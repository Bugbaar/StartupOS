import { Response, NextFunction } from 'express';
import { Task } from '../models/task.model';
import { Idea } from '../models/idea.model';
import { Milestone } from '../models/milestone.model';
import { StartupMember } from '../models/startup-member.model';
import { calculateDetailedHealthScore } from '../services/startupHealthService';
import { AuthenticatedRequest } from '../types';
import { ForbiddenError } from '../utils/errors';

export const getDashboardData = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new ForbiddenError('Not authorized');
    }

    const { startupId } = req.params;
    const userId = req.user.userId;

    // Check membership
    const membership = await StartupMember.findOne({ startupId, userId });
    if (!membership) {
      throw new ForbiddenError('You are not a member of this startup');
    }

    // Calculations
    const healthDetails = await calculateDetailedHealthScore(startupId);
    const healthScore = healthDetails.score;

    // Active tasks: TODO or IN_PROGRESS
    const activeTasks = await Task.countDocuments({
      startupId,
      status: { $in: ['TODO', 'IN_PROGRESS'] },
    });

    // Task status counts
    const taskStatusCounts = {
      BACKLOG: await Task.countDocuments({ startupId, status: 'BACKLOG' }),
      TODO: await Task.countDocuments({ startupId, status: 'TODO' }),
      IN_PROGRESS: await Task.countDocuments({ startupId, status: 'IN_PROGRESS' }),
      DONE: await Task.countDocuments({ startupId, status: 'DONE' }),
    };

    // Task priority counts
    const taskPriorityCounts = {
      LOW: await Task.countDocuments({ startupId, priority: 'LOW' }),
      MEDIUM: await Task.countDocuments({ startupId, priority: 'MEDIUM' }),
      HIGH: await Task.countDocuments({ startupId, priority: 'HIGH' }),
      URGENT: await Task.countDocuments({ startupId, priority: 'URGENT' }),
    };

    // Ideas counts
    const ideasCount = await Idea.countDocuments({ startupId });
    const validatingIdeas = await Idea.countDocuments({ startupId, status: 'VALIDATING' });

    // Idea validation scores for top ideas
    const ideaValidationScores = await Idea.find({ startupId }, 'title status validationScore')
      .sort({ validationScore: -1 })
      .limit(6);

    // Milestones counts
    const totalMilestones = await Milestone.countDocuments({ startupId });
    const completedMilestones = await Milestone.countDocuments({ startupId, status: 'COMPLETED' });

    // Activity aggregates
    const recentTasks = await Task.find({ startupId })
      .sort({ updatedAt: -1 })
      .limit(5);

    const recentIdeas = await Idea.find({ startupId })
      .sort({ updatedAt: -1 })
      .limit(5);

    const upcomingMilestones = await Milestone.find({
      startupId,
      status: { $ne: 'COMPLETED' },
    })
      .sort({ dueDate: 1 })
      .limit(3);

    res.status(200).json({
      success: true,
      data: {
        healthScore,
        healthBreakdown: healthDetails,
        taskStatusCounts,
        taskPriorityCounts,
        ideaValidationScores,
        activeTasks,
        ideasCount,
        validatingIdeas,
        milestones: {
          total: totalMilestones,
          completed: completedMilestones,
        },
        recentTasks,
        recentIdeas,
        upcomingMilestones,
      },
    });
  } catch (error) {
    next(error);
  }
};
