import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/database';
import { Project } from '@/models';
import { requireAuth } from '@/lib/auth';

/**
 * GET /api/admin/projects
 * Fetch all projects
 */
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

        // Fetch all projects, sorted by creation date (newest first)
        const projects = await Project.find({})
            .sort({ createdAt: -1 })
            .lean();

        return NextResponse.json({
            success: true,
            data: {
                projects,
                total: projects.length,
            },
            message: 'Projects fetched successfully',
        });
    } catch (error) {
        console.error('Error fetching projects:', error);
        return NextResponse.json(
            {
                success: false,
                message: 'Failed to fetch projects',
                error: error instanceof Error ? error.message : 'Unknown error',
            },
            { status: 500 }
        );
    }
}

/**
 * POST /api/admin/projects
 * Create a new project
 */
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
        const { title, category } = body;

        // Validate required fields
        if (!title || !category) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Title and category are required',
                },
                { status: 400 }
            );
        }

        // Validate category
        const validCategories = ['AI/ML', 'Software', 'Web', 'Mobile', 'Data Science', 'DevOps', 'Other'];
        if (!validCategories.includes(category)) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Invalid category',
                },
                { status: 400 }
            );
        }

        // Connect to database
        await connectDB();

        // Create new project
        const newProject = await Project.create({
            title: title.trim(),
            category,
        });

        return NextResponse.json(
            {
                success: true,
                data: newProject,
                message: 'Project created successfully',
            },
            { status: 201 }
        );
    } catch (error) {
        console.error('Error creating project:', error);

        // Handle validation errors
        if (error instanceof Error && error.name === 'ValidationError') {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Validation error',
                    error: error.message,
                },
                { status: 400 }
            );
        }

        return NextResponse.json(
            {
                success: false,
                message: 'Failed to create project',
                error: error instanceof Error ? error.message : 'Unknown error',
            },
            { status: 500 }
        );
    }
}
