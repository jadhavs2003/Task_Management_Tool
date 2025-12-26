import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/database';
import User from '@/models/User';
import { requireAuth } from '@/lib/auth';

// GET - Fetch hierarchy structure
export async function GET(request: NextRequest) {
    try {
        // Verify authentication and admin role
        const user = await requireAuth();

        if (user.role !== 'admin') {
            return NextResponse.json(
                { success: false, message: 'Admin access required' },
                { status: 403 }
            );
        }

        // Connect to database
        await connectDB();

        // Fetch all users with their manager information
        const users = await User.find()
            .select('firstName middleName lastName email role managerIds department position isActive')
            .populate('managerIds', 'firstName middleName lastName email')
            .sort({ createdAt: -1 })
            .lean();

        // Build hierarchy tree structure
        const userMap = new Map();
        const hierarchy: any[] = [];

        // First pass: create a map of all users
        users.forEach((u: any) => {
            userMap.set(u._id.toString(), {
                ...u,
                _id: u._id.toString(),
                managerIds: u.managerIds?.map((m: any) => m._id?.toString()) || [],
                managersInfo: u.managerIds ? u.managerIds.map((m: any) => ({
                    firstName: m.firstName,
                    middleName: m.middleName,
                    lastName: m.lastName,
                    email: m.email,
                })) : [],
                subordinates: [] // Keep for compatibility, but may not be used
            });
        });

        // Since many-to-many, don't build tree, just collect all users
        // Top-level are those with no managers
        userMap.forEach((user: any) => {
            if (user.managerIds.length === 0) {
                hierarchy.push(user);
            }
        });

        // Get statistics
        const managerSet = new Set<string>();
        users.forEach((u: any) => {
            (u.managerIds || []).forEach((m: any) => managerSet.add(m._id?.toString()));
        });
        const stats = {
            totalUsers: users.length,
            admins: users.filter((u: any) => u.role === 'admin').length,
            managers: managerSet.size,
            employees: users.filter((u: any) => u.role === 'employee').length,
            unassigned: users.filter((u: any) => (u.managerIds?.length || 0) === 0 && u.role !== 'admin').length,
        };

        return NextResponse.json({
            success: true,
            message: 'Hierarchy fetched successfully',
            data: {
                hierarchy,
                allUsers: Array.from(userMap.values()),
                stats
            }
        });
    } catch (error: any) {
        console.error('Error fetching hierarchy:', error);
        return NextResponse.json(
            {
                success: false,
                message: 'Failed to fetch hierarchy',
                error: error.message
            },
            { status: 500 }
        );
    }
}

// PUT - Update user hierarchy (assign manager, department, position)
export async function PUT(request: NextRequest) {
    try {
        // Verify authentication and admin role
        const user = await requireAuth();

        if (user.role !== 'admin') {
            return NextResponse.json(
                { success: false, message: 'Admin access required' },
                { status: 403 }
            );
        }

        // Parse request body
        const body = await request.json();
        const { userId, managerIds, department, position } = body;

        // Validate required fields
        if (!userId) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'User ID is required'
                },
                { status: 400 }
            );
        }

        // Connect to database
        await connectDB();

        // Find the user
        const targetUser = await User.findById(userId);
        if (!targetUser) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'User not found'
                },
                { status: 404 }
            );
        }

        // Prevent circular hierarchy
        if (managerIds && managerIds.length > 0) {
            // Check if all managerIds are valid
            const managers = await User.find({ _id: { $in: managerIds } });
            if (managers.length !== managerIds.length) {
                return NextResponse.json(
                    {
                        success: false,
                        message: 'One or more managers not found'
                    },
                    { status: 404 }
                );
            }

            // Check if user is trying to assign themselves as their own manager
            if (managerIds.includes(userId)) {
                return NextResponse.json(
                    {
                        success: false,
                        message: 'User cannot be their own manager'
                    },
                    { status: 400 }
                );
            }

            // Check for circular reference
            // Get all users to check chains
            const allUsers = await User.find().select('managerIds').lean();
            const userManagerMap = new Map<string, string[]>();
            allUsers.forEach((u: any) => {
                userManagerMap.set(u._id.toString(), u.managerIds?.map((m: any) => m.toString()) || []);
            });

            // Function to get all ancestors
            const getAncestors = (id: string, visited = new Set<string>()): string[] => {
                if (visited.has(id)) return [];
                visited.add(id);
                const managers = userManagerMap.get(id) || [];
                let ancestors: string[] = [];
                managers.forEach(m => {
                    ancestors.push(m, ...getAncestors(m, visited));
                });
                return ancestors;
            };

            // Check if any manager has userId in their ancestors
            for (const mId of managerIds) {
                const ancestors = getAncestors(mId);
                if (ancestors.includes(userId)) {
                    return NextResponse.json(
                        {
                            success: false,
                            message: 'Circular hierarchy detected. This assignment would create a loop.'
                        },
                        { status: 400 }
                    );
                }
            }
        }

        // Update user hierarchy
        if (managerIds !== undefined) {
            targetUser.managerIds = managerIds || [];
        }
        if (department !== undefined) {
            targetUser.department = department;
        }
        if (position !== undefined) {
            targetUser.position = position;
        }

        // Save updated user
        await targetUser.save();

        // Fetch updated user with manager info
        const updatedUser = await User.findById(userId)
            .select('firstName middleName lastName email role managerIds department position isActive')
            .populate('managerIds', 'firstName middleName lastName email')
            .lean();

        return NextResponse.json({
            success: true,
            message: 'Hierarchy updated successfully',
            data: {
                user: updatedUser
            }
        });
    } catch (error: any) {
        console.error('Error updating hierarchy:', error);
        return NextResponse.json(
            {
                success: false,
                message: 'Failed to update hierarchy',
                error: error.message
            },
            { status: 500 }
        );
    }
}

// POST - Bulk assign manager to multiple users
export async function POST(request: NextRequest) {
    try {
        // Verify authentication and admin role
        const user = await requireAuth();

        if (user.role !== 'admin') {
            return NextResponse.json(
                { success: false, message: 'Admin access required' },
                { status: 403 }
            );
        }

        // Parse request body
        const body = await request.json();
        const { userIds, managerIds, department } = body;

        // Validate required fields
        if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'User IDs array is required'
                },
                { status: 400 }
            );
        }

        // Connect to database
        await connectDB();

        // Verify managers exist if provided
        if (managerIds && managerIds.length > 0) {
            const managers = await User.find({ _id: { $in: managerIds } });
            if (managers.length !== managerIds.length) {
                return NextResponse.json(
                    {
                        success: false,
                        message: 'One or more managers not found'
                    },
                    { status: 404 }
                );
            }
        }

        // Update all users
        const updateData: any = {};
        if (managerIds !== undefined) {
            updateData.managerIds = managerIds || [];
        }
        if (department !== undefined) {
            updateData.department = department;
        }

        const result = await User.updateMany(
            { _id: { $in: userIds } },
            { $set: updateData }
        );

        return NextResponse.json({
            success: true,
            message: `Successfully updated ${result.modifiedCount} user(s)`,
            data: {
                modifiedCount: result.modifiedCount
            }
        });
    } catch (error: any) {
        console.error('Error bulk updating hierarchy:', error);
        return NextResponse.json(
            {
                success: false,
                message: 'Failed to bulk update hierarchy',
                error: error.message
            },
            { status: 500 }
        );
    }
}
