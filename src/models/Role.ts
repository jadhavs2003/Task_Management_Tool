import mongoose, { Schema, Document, Model } from 'mongoose';

// Interface for Role document
export interface IRole extends Document {
    roleName: string;
    createdAt: Date;
    updatedAt: Date;
}

// Role Schema
const RoleSchema = new Schema<IRole>(
    {
        roleName: {
            type: String,
            required: [true, 'Role name is required'],
            unique: true,
            trim: true,
            minlength: [2, 'Role name must be at least 2 characters'],
            maxlength: [50, 'Role name cannot exceed 50 characters'],
        },
    },
    {
        timestamps: true, // Automatically adds createdAt and updatedAt fields
        strict: false, // Allow fields not in schema (for backward compatibility)
    }
);

// Create and export the model
// Force delete old model if it exists to clear cached schema
if (mongoose.models.Role) {
    delete mongoose.models.Role;
}

const Role: Model<IRole> = mongoose.model<IRole>('Role', RoleSchema);

export default Role;

