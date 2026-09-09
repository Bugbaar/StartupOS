import { Router } from 'express';
import authRouter from './auth.routes';
import startupRouter from './startup.routes';
import ideaRouter from './idea.routes';
import taskRouter from './task.routes';
import milestoneRouter from './milestone.routes';
import dashboardRouter from './dashboard.routes';

const router = Router();

router.use('/auth', authRouter);
router.use('/startups', startupRouter);
router.use('/', ideaRouter);
router.use('/', taskRouter);
router.use('/', milestoneRouter);
router.use('/', dashboardRouter);

export default router;
