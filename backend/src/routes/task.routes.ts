import { Router } from 'express';
import {
  createTask,
  getTasks,
  getTask,
  updateTask,
  deleteTask
} from '../controllers/task.controller';
import { protect } from '../middleware/auth.middleware';

const router = Router();

// Routes for startup tasks list/creation
router.post('/startups/:startupId/tasks', protect, createTask);
router.get('/startups/:startupId/tasks', protect, getTasks);

// Routes for individual tasks
router.get('/tasks/:id', protect, getTask);
router.patch('/tasks/:id', protect, updateTask);
router.delete('/tasks/:id', protect, deleteTask);

export default router;
