import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
    getTasks,
    createTask,
    updateTask,
    deleteTask,
    updateTaskStatus,
} from '../controllers/taskController.js';

const router = express.Router();

// Apply auth middleware to all task routes
router.use(protect);

router.route('/').get(getTasks).post(createTask);
router.route('/:id').put(updateTask).delete(deleteTask);
router.route('/:id/status').patch(updateTaskStatus);

export default router;
