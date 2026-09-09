import { Router } from 'express';
import {
  createStartup,
  getStartups,
  getStartup,
  updateStartup,
  deleteStartup
} from '../controllers/startup.controller';
import { protect } from '../middleware/auth.middleware';

const router = Router();

router.post('/', protect, createStartup);
router.get('/', protect, getStartups);
router.get('/:id', protect, getStartup);
router.patch('/:id', protect, updateStartup);
router.delete('/:id', protect, deleteStartup);

export default router;
