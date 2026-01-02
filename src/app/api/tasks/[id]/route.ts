import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/session';
import { connectDB } from '@/lib/database';
import Task from '@/models/Task';

export async function PATCH(
    req: NextRequest,
    props: { params: Promise<{ id: string }> }
) {
    const params = await props.params;
    try {
        await connectDB();

        // Verify authentication
        const user = await getCurrentUser();
        if (!user) {
            return NextResponse.json(
                { success: false, message: 'Unauthorized' },
                { status: 401 }
            );
        }

        const { id } = params;
        const body = await req.json();
        const { status, incompleteReason } = body;

        // Validation for Incomplete status
        // Incomplete reason is optional for Pending status

        const updatedTask = await Task.findOneAndUpdate(
            {
                _id: id,
                $or: [
                    { createdBy: user.userId },
                    { assignedTo: user.userId }
                ]
            },
            {
                $set: {
                    ...(status && { status }),
                    ...(incompleteReason !== undefined && { incompleteReason }),
                }
            },
            { new: true }
        );

        if (!updatedTask) {
            return NextResponse.json(
                { success: false, message: 'Task not found or permission denied' },
                { status: 404 }
            );
        }

        return NextResponse.json(
            { success: true, message: 'Task updated successfully', task: updatedTask },
            { status: 200 }
        );
    } catch (error: unknown) {
        console.error('Update Task Error:', error);
        const errorMessage = error instanceof Error ? error.message : 'Internal Server Error';
        return NextResponse.json(
            { success: false, message: errorMessage },
            { status: 500 }
        );
    }
}
