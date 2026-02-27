import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User',
        },
        title: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            trim: true,
        },
        status: {
            type: String,
            required: true,
            enum: ['todo', 'in-progress', 'completed'],
            default: 'todo',
        },
    },
    {
        timestamps: true,
    }
);

taskSchema.index({ title: 'text', description: 'text' });
taskSchema.index({ user: 1, status: 1 });

const Task = mongoose.model('Task', taskSchema);
export default Task;
