import { Router } from 'express';
import {
  createIdea,
  getIdeas,
  getIdea,
  updateIdea,
  deleteIdea
} from '../controllers/idea.controller';
import { protect } from '../middleware/auth.middleware';

const router = Router();

// Routes for startup ideas list/creation
router.post('/startups/:startupId/ideas', protect, createIdea);
router.get('/startups/:startupId/ideas', protect, getIdeas);

// Routes for individual ideas
router.get('/ideas/:id', protect, getIdea);
router.patch('/ideas/:id', protect, updateIdea);
router.delete('/ideas/:id', protect, deleteIdea);

export default router;
