import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IProject extends Document {
    title: string;
    category: 'Software' | 'Data Science' | 'Quality Assurance' | 'Product Management';
    createdAt: Date;
    updatedAt: Date;
}

const ProjectSchema = new Schema<IProject>(
    {
        title: {
            type: String,
            required: [true, 'Project title is required'],
            trim: true,
            maxlength: [100, 'Title cannot exceed 100 characters'],
        },
        category: {
            type: String,
            enum: ['Software', 'Data Science', 'Quality Assurance', 'Product Management'],
            required: [true, 'Category is required'],
        },
    },
    {
        timestamps: true,
    }
);

// Prevent model recompilation in development
// Delete the model from cache if it exists to ensure schema updates are applied
if (mongoose.models.Project) {
    delete mongoose.models.Project;
}

const Project: Model<IProject> = mongoose.model<IProject>('Project', ProjectSchema);

export default Project;
