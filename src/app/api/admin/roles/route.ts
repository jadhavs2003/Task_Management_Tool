import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/database';
import { Role } from '@/models';
import { requireAuth } from '@/lib/auth';

// GET - Fetch all roles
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

        // Fetch all roles, sorted by creation date (newest first)
        const roles = await Role.find().sort({ createdAt: -1 }).lean();

        return NextResponse.json({
            success: true,
            message: 'Roles fetched successfully',
            data: {
                roles,
                count: roles.length
            }
        });
    } catch (error: unknown) {
        console.error('Error fetching roles:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return NextResponse.json(
            {
                success: false,
                message: 'Failed to fetch roles',
                error: errorMessage
            },
            { status: 500 }
        );
    }
}

// POST - Create a new role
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
        const { roleName } = body;

        // Validate required fields
        if (!roleName) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Role name is required'
                },
                { status: 400 }
            );
        }

        // Connect to database
        console.log('Connecting to database...');
        await connectDB();
        console.log('Database connected successfully');

        // Check if role with same name already exists
        console.log('Checking for existing role with name:', roleName);
        const existingRole = await Role.findOne({
            roleName: { $regex: new RegExp(`^${roleName}$`, 'i') }
        });

        if (existingRole) {
            console.log('Role already exists:', existingRole);
            return NextResponse.json(
                {
                    success: false,
                    message: 'A role with this name already exists'
                },
                { status: 400 }
            );
        }

        // Create new role
        console.log('Creating new role with data:', { roleName: roleName.trim() });
        const newRole = await Role.create({
            roleName: roleName.trim()
        });
        console.log('Role created successfully:', newRole);

        return NextResponse.json({
            success: true,
            message: 'Role created successfully',
            data: {
                role: newRole
            }
        }, { status: 201 });
    } catch (error: unknown) {
        console.error('Error creating role:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        const errorName = error instanceof Error ? error.name : 'Error';
        console.error('Error details:', {
            message: errorMessage,
            name: errorName,
            stack: error instanceof Error ? error.stack : undefined
        });
        return NextResponse.json(
            {
                success: false,
                message: 'Failed to create role',
                error: errorMessage,
                details: errorName
            },
            { status: 500 }
        );
    }
}

// PUT - Update an existing role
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
        const { roleId, roleName } = body;

        // Validate required fields
        if (!roleId) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Role ID is required'
                },
                { status: 400 }
            );
        }

        if (!roleName) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Role name is required'
                },
                { status: 400 }
            );
        }

        // Connect to database
        await connectDB();

        // Find the role
        const role = await Role.findById(roleId);
        if (!role) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Role not found'
                },
                { status: 404 }
            );
        }

        // Check for duplicate role name
        const existingRole = await Role.findOne({
            _id: { $ne: roleId },
            roleName: { $regex: new RegExp(`^${roleName}$`, 'i') }
        });

        if (existingRole) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'A role with this name already exists'
                },
                { status: 400 }
            );
        }

        // Update role name
        role.roleName = roleName.trim();

        // Save updated role
        await role.save();

        return NextResponse.json({
            success: true,
            message: 'Role updated successfully',
            data: {
                role
            }
        });
    } catch (error: unknown) {
        console.error('Error updating role:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return NextResponse.json(
            {
                success: false,
                message: 'Failed to update role',
                error: errorMessage
            },
            { status: 500 }
        );
    }
}

// DELETE - Delete a role
export async function DELETE(request: NextRequest) {
    try {
        // Verify authentication and admin role
        const user = await requireAuth();

        if (user.role !== 'admin') {
            return NextResponse.json(
                { success: false, message: 'Admin access required' },
                { status: 403 }
            );
        }

        // Get roleId from URL search params
        const { searchParams } = new URL(request.url);
        const roleId = searchParams.get('roleId');

        // Validate required fields
        if (!roleId) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Role ID is required'
                },
                { status: 400 }
            );
        }

        // Connect to database
        await connectDB();

        // Find and delete the role
        const deletedRole = await Role.findByIdAndDelete(roleId);

        if (!deletedRole) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Role not found'
                },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            message: 'Role deleted successfully',
            data: {
                role: deletedRole
            }
        });
    } catch (error: unknown) {
        console.error('Error deleting role:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return NextResponse.json(
            {
                success: false,
                message: 'Failed to delete role',
                error: errorMessage
            },
            { status: 500 }
        );
    }
}
