import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/database';
import User from '@/models/User';
import { requireAuth } from '@/lib/auth';

interface PopulatedManager {
    _id: string | { toString(): string };
    firstName: string;
    middleName?: string;
    lastName: string;
    email: string;
}


interface HierarchyUser {
    _id: string;
    firstName: string;
    middleName?: string;
    lastName: string;
    email: string;
    role: string;
    managerIds: string[];
    managerInfos: Array<{
        _id: string;
        firstName: string;
        middleName?: string;
        lastName: string;
        email: string;
    }>;
    department?: string;
    position?: string;
    isActive: boolean;
    subordinates: HierarchyUser[];
}

// GET - Fetch hierarchy structure
export async function GET(_request: NextRequest) {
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

        // Build hierarchy structure supporting multiple managers
        const userMap = new Map<string, HierarchyUser>();
        const hierarchy: HierarchyUser[] = [];

        // First pass: create a map of all users
        users.forEach((u) => {
            const userId = typeof u._id === 'string' ? u._id : String(u._id);
            const managerIds = Array.isArray(u.managerIds) 
                ? u.managerIds.map((m) => {
                    if (typeof m === 'string') return m;
                    if (typeof m === 'object' && m && '_id' in m) {
                        const mId = m._id;
                        return typeof mId === 'string' ? mId : String(mId);
                    }
                    return String(m);
                }).filter(Boolean) as string[]
                : [];
            
            const managerInfos = Array.isArray(u.managerIds)
                ? u.managerIds
                    .filter((m) => m && typeof m === 'object' && !('toHexString' in m) && 'firstName' in m)
                    .map((m) => {
                        const manager = m as PopulatedManager;
                        return {
                            _id: typeof manager._id === 'string' ? manager._id : String(manager._id),
                            firstName: manager.firstName,
                            middleName: manager.middleName,
                            lastName: manager.lastName,
                            email: manager.email,
                        };
                    })
                : [];

            userMap.set(userId, {
                _id: userId,
                firstName: u.firstName,
                middleName: u.middleName,
                lastName: u.lastName,
                email: u.email,
                role: u.role,
                managerIds: managerIds,
                managerInfos: managerInfos,
                department: u.department,
                position: u.position,
                isActive: u.isActive,
                subordinates: []
            });
        });

        // Second pass: build the tree (users appear under all their managers)
        userMap.forEach((user: HierarchyUser) => {
            if (user.managerIds && user.managerIds.length > 0) {
                // Add user to each manager's subordinates list
                user.managerIds.forEach((managerId: string) => {
                    const manager = userMap.get(managerId);
                    if (manager) {
                        manager.subordinates.push(user);
                    }
                });
            } else {
                // Top-level user (no managers)
                hierarchy.push(user);
            }
        });

        // Get statistics
        const stats = {
            totalUsers: users.length,
            admins: users.filter((u) => u.role === 'admin').length,
            managers: Array.from(userMap.values()).filter((u: HierarchyUser) => u.subordinates.length > 0).length,
            employees: users.filter((u) => u.role === 'employee').length,
            unassigned: users.filter((u) => {
                const managerIds = Array.isArray(u.managerIds) ? u.managerIds : [];
                return managerIds.length === 0 && u.role !== 'admin';
            }).length,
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
    } catch (error: unknown) {
        console.error('Error fetching hierarchy:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return NextResponse.json(
            {
                success: false,
                message: 'Failed to fetch hierarchy',
                error: errorMessage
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
        const { userId, managerId, action, department, position } = body;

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

        // Initialize managerIds array if it doesn't exist
        if (!targetUser.managerIds) {
            targetUser.managerIds = [];
        }

        // Handle manager assignment/removal
        if (managerId !== undefined && managerId !== null) {
            // Check if managerId is valid
            const manager = await User.findById(managerId);
            if (!manager) {
                return NextResponse.json(
                    {
                        success: false,
                        message: 'Manager not found'
                    },
                    { status: 404 }
                );
            }

            // Check if user is trying to assign themselves as their own manager
            if (userId === managerId) {
                return NextResponse.json(
                    {
                        success: false,
                        message: 'User cannot be their own manager'
                    },
                    { status: 400 }
                );
            }

            // Check if manager is already assigned
            const managerIdStr = managerId.toString();
            const isAlreadyAssigned = targetUser.managerIds.some(
                (id: mongoose.Types.ObjectId) => id.toString() === managerIdStr
            );

            // Determine action: 'add' (default) or 'remove'
            const operation = action || 'add';

            if (operation === 'add') {
                if (isAlreadyAssigned) {
                    return NextResponse.json(
                        {
                            success: false,
                            message: 'Manager is already assigned to this user'
                        },
                        { status: 400 }
                    );
                }

                // Prevent circular hierarchy - check all manager chains
                const checkCircularReference = async (managerIdToCheck: string, userIdToCheck: string): Promise<boolean> => {
                    const managerToCheck = await User.findById(managerIdToCheck);
                    if (!managerToCheck) return false;

                    const managerIds = Array.isArray(managerToCheck.managerIds) ? managerToCheck.managerIds : [];
                    
                    // Check if this manager has the user as a manager
                    for (const mid of managerIds) {
                        if (mid.toString() === userIdToCheck) {
                            return true; // Circular reference found
                        }
                        // Recursively check up the chain
                        if (await checkCircularReference(mid.toString(), userIdToCheck)) {
                            return true;
                        }
                    }
                    return false;
                };

                if (await checkCircularReference(managerIdStr, userId)) {
                    return NextResponse.json(
                        {
                            success: false,
                            message: 'Circular hierarchy detected. This assignment would create a loop.'
                        },
                        { status: 400 }
                    );
                }

                // Add manager to array
                targetUser.managerIds.push(managerId);
            } else if (operation === 'remove') {
                if (!isAlreadyAssigned) {
                    return NextResponse.json(
                        {
                            success: false,
                            message: 'Manager is not assigned to this user'
                        },
                        { status: 400 }
                    );
                }
                // Remove manager from array
                targetUser.managerIds = targetUser.managerIds.filter(
                    (id: mongoose.Types.ObjectId) => id.toString() !== managerIdStr
                );
            }
        }

        // Update department and position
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
    } catch (error: unknown) {
        console.error('Error updating hierarchy:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return NextResponse.json(
            {
                success: false,
                message: 'Failed to update hierarchy',
                error: errorMessage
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
        const { userIds, managerId, department } = body;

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

        // Verify manager exists if provided
        if (managerId) {
            const manager = await User.findById(managerId);
            if (!manager) {
                return NextResponse.json(
                    {
                        success: false,
                        message: 'Manager not found'
                    },
                    { status: 404 }
                );
            }
        }

        // Update all users
        const updateData: { department?: string; position?: string; managerIds?: mongoose.Types.ObjectId[] } = {};
        if (managerId !== undefined) {
            // For bulk updates, replace managerIds with the single provided managerId (or clear if null)
            updateData.managerIds = managerId ? [managerId] : [];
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
    } catch (error: unknown) {
        console.error('Error bulk updating hierarchy:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return NextResponse.json(
            {
                success: false,
                message: 'Failed to bulk update hierarchy',
                error: errorMessage
            },
            { status: 500 }
        );
    }
}
