import { Router } from 'express';
import { register, login, getMe, googleAuth } from '../controllers/auth.controller';
import { protect } from '../middleware/auth.middleware';
import {
  registerRateLimiter,
  loginRateLimiter,
  googleAuthRateLimiter,
  sessionReadRateLimiter,
} from '../middleware/rateLimiter.middleware';

const router = Router();

router.post('/register', registerRateLimiter, register);
router.post('/login', loginRateLimiter, login);
router.post('/google', googleAuthRateLimiter, googleAuth);
router.get('/me', sessionReadRateLimiter, protect, getMe);

export default router;

