import { Router } from 'express';
import { register, login, getMe, googleAuth } from '../controllers/auth.controller';
import { protect } from '../middleware/auth.middleware';
import { authRateLimiter } from '../middleware/rateLimiter.middleware';

const router = Router();

// Apply rate limiting to all authentication endpoints
router.use(authRateLimiter);

router.post('/register', register);
router.post('/login', login);
router.post('/google', googleAuth);
router.get('/me', protect, getMe);

export default router;

