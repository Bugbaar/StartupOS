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

    // Default zero structures
    const emptyStatusCounts = { BACKLOG: 0, TODO: 0, IN_PROGRESS: 0, DONE: 0 };
    const emptyPriorityCounts = { LOW: 0, MEDIUM: 0, HIGH: 0, URGENT: 0 };

    // Run independent dashboard queries in parallel
    const [
      healthDetails,
      statusRows,
      priorityRows,
      ideasCount,
      validatingIdeas,
      ideaValidationScores,
      totalMilestones,
      completedMilestones,
      recentTasks,
      recentIdeas,
      upcomingMilestones,
    ] = await Promise.all([
      calculateDetailedHealthScore(startupId),
      Task.aggregate<{ _id: string; count: number }>([
        { $match: { startupId } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Task.aggregate<{ _id: string; count: number }>([
        { $match: { startupId } },
        { $group: { _id: '$priority', count: { $sum: 1 } } },
      ]),
      Idea.countDocuments({ startupId }),
      Idea.countDocuments({ startupId, status: 'VALIDATING' }),
      Idea.find({ startupId }, 'title status validationScore')
        .sort({ validationScore: -1 })
        .limit(6),
      Milestone.countDocuments({ startupId }),
      Milestone.countDocuments({ startupId, status: 'COMPLETED' }),
      Task.find({ startupId }).sort({ updatedAt: -1 }).limit(5),
      Idea.find({ startupId }).sort({ updatedAt: -1 }).limit(5),
      Milestone.find({
        startupId,
        status: { $ne: 'COMPLETED' },
      })
        .sort({ dueDate: 1 })
        .limit(3),
    ]);

    const taskStatusCounts = statusRows.reduce(
      (acc, row) => ({ ...acc, [row._id]: row.count }),
      { ...emptyStatusCounts }
    );
    const taskPriorityCounts = priorityRows.reduce(
      (acc, row) => ({ ...acc, [row._id]: row.count }),
      { ...emptyPriorityCounts }
    );
    const activeTasks = (taskStatusCounts.TODO || 0) + (taskStatusCounts.IN_PROGRESS || 0);
    const healthScore = healthDetails.score;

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
