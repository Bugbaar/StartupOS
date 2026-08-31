import { Router } from 'express';
import {
  createMilestone,
  getMilestones,
  getMilestone,
  updateMilestone,
  deleteMilestone
} from '../controllers/milestone.controller';
import { protect } from '../middleware/auth.middleware';

const router = Router();

// Routes for startup milestones list/creation
router.post('/startups/:startupId/milestones', protect, createMilestone);
router.get('/startups/:startupId/milestones', protect, getMilestones);

// Routes for individual milestones
router.get('/milestones/:id', protect, getMilestone);
router.patch('/milestones/:id', protect, updateMilestone);
router.delete('/milestones/:id', protect, deleteMilestone);

export default router;
