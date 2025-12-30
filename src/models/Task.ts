import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ITask extends Document {
     title: string;
     description: string;
     category: 'Development' | 'Bug Fix' | 'Testing' | 'Meeting' | 'Research' | 'Other';
     priority: 'Low' | 'Medium' | 'High';
     startDate: Date;
     endDate?: Date;
     status: 'Pending' | 'In Progress' | 'Completed' | 'Hold';
     incompleteReason?: string;
     projectId?: mongoose.Types.ObjectId; // Optional: Associated project
     createdBy: mongoose.Types.ObjectId;
     assignedTo?: mongoose.Types.ObjectId; // Optional: Task assigned to an employee by admin
     createdAt: Date;
     updatedAt: Date;
 }

const TaskSchema = new Schema<ITask>(
    {
        title: {
            type: String,
            required: [true, 'Task title is required'],
            trim: true,
            maxlength: [100, 'Title cannot exceed 100 characters'],
        },
        description: {
            type: String,
            required: [true, 'Description is required'],
            trim: true,
        },
        category: {
            type: String,
            enum: ['Development', 'Bug Fix', 'Testing', 'Meeting', 'Research', 'Other'],
            required: [true, 'Category is required'],
        },
        priority: {
            type: String,
            enum: ['Low', 'Medium', 'High'],
            default: 'Medium',
        },
        startDate: {
            type: Date,
            required: [true, 'Start date is required'],
        },
        endDate: {
            type: Date,
        },
        status: {
            type: String,
            enum: ['Pending', 'In Progress', 'Completed', 'Hold'],
            default: 'Pending',
        },
        incompleteReason: {
            type: String,
            trim: true,
        },
        projectId: {
            type: Schema.Types.ObjectId,
            ref: 'Project',
            required: false,
        },
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        assignedTo: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: false,
        },
    },
    {
        timestamps: true,
    }
);

// Prevent model recompilation in development
// Delete the model from cache if it exists to ensure schema updates are applied
if (mongoose.models.Task) {
    delete mongoose.models.Task;
}

const Task: Model<ITask> = mongoose.model<ITask>('Task', TaskSchema);

export default Task;
