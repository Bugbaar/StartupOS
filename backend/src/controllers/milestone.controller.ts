import { Response, NextFunction } from 'express';
import { Milestone } from '../models/milestone.model';
import { Task } from '../models/task.model';
import { StartupMember } from '../models/startup-member.model';
import { validateCreateMilestoneInput, validateUpdateMilestoneInput } from '../validators/milestone.validator';
import { AuthenticatedRequest } from '../types';
import { NotFoundError, ForbiddenError } from '../utils/errors';

export const createMilestone = async (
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
    if (!membership || membership.role === 'VIEWER') {
      throw new ForbiddenError('You do not have permission to create milestones in this workspace');
    }

    validateCreateMilestoneInput(req.body);
    const { title, description, status, startDate, dueDate } = req.body;

    const milestone = await Milestone.create({
      startupId,
      title,
      description,
      status: status || 'PLANNED',
      startDate,
      dueDate,
      createdBy: userId,
    });

    res.status(201).json({
      success: true,
      data: {
        milestone: {
          ...milestone.toJSON(),
          progress: 0,
          tasks: { total: 0, completed: 0 },
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getMilestones = async (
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

    const milestones = await Milestone.find({ startupId }).sort({ dueDate: 1 });

    // Compute progress for each milestone on the fly
    const computedMilestones = await Promise.all(
      milestones.map(async (m) => {
        const linkedTasks = await Task.find({ milestoneId: m._id });
        const total = linkedTasks.length;
        const completed = linkedTasks.filter((t) => t.status === 'DONE').length;
        const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

        return {
          ...m.toJSON(),
          progress,
          tasks: { total, completed },
        };
      })
    );

    res.status(200).json({
      success: true,
      data: {
        milestones: computedMilestones,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getMilestone = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new ForbiddenError('Not authorized');
    }

    const { id } = req.params;
    const userId = req.user.userId;

    const milestone = await Milestone.findById(id);
    if (!milestone) {
      throw new NotFoundError('Milestone not found');
    }

    // Check membership of parent startup
    const membership = await StartupMember.findOne({ startupId: milestone.startupId, userId });
    if (!membership) {
      throw new ForbiddenError('You do not have access to this milestone');
    }

    // Compute progress
    const linkedTasks = await Task.find({ milestoneId: milestone._id });
    const total = linkedTasks.length;
    const completed = linkedTasks.filter((t) => t.status === 'DONE').length;
    const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

    res.status(200).json({
      success: true,
      data: {
        milestone: {
          ...milestone.toJSON(),
          progress,
          tasks: { total, completed },
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateMilestone = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new ForbiddenError('Not authorized');
    }

    const { id } = req.params;
    const userId = req.user.userId;

    const milestone = await Milestone.findById(id);
    if (!milestone) {
      throw new NotFoundError('Milestone not found');
    }

    // Check membership and write access
    const membership = await StartupMember.findOne({ startupId: milestone.startupId, userId });
    if (!membership || membership.role === 'VIEWER') {
      throw new ForbiddenError('You do not have permission to update milestones in this workspace');
    }

    validateUpdateMilestoneInput(req.body);
    const { title, description, status, startDate, dueDate } = req.body;

    const updateFields: Record<string, any> = {};
    if (title !== undefined) updateFields.title = title;
    if (description !== undefined) updateFields.description = description;
    if (status !== undefined) updateFields.status = status;
    if (startDate !== undefined) updateFields.startDate = startDate;
    if (dueDate !== undefined) updateFields.dueDate = dueDate;

    const updatedMilestone = await Milestone.findByIdAndUpdate(
      id,
      { $set: updateFields },
      { new: true, runValidators: true }
    );

    // Compute progress for response
    const linkedTasks = await Task.find({ milestoneId: id });
    const total = linkedTasks.length;
    const completed = linkedTasks.filter((t) => t.status === 'DONE').length;
    const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

    res.status(200).json({
      success: true,
      data: {
        milestone: {
          ...updatedMilestone?.toJSON(),
          progress: progress > 100 ? 100 : progress,
          tasks: { total, completed },
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteMilestone = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new ForbiddenError('Not authorized');
    }

    const { id } = req.params;
    const userId = req.user.userId;

    const milestone = await Milestone.findById(id);
    if (!milestone) {
      throw new NotFoundError('Milestone not found');
    }

    // Check membership and write access
    const membership = await StartupMember.findOne({ startupId: milestone.startupId, userId });
    if (!membership || membership.role === 'VIEWER') {
      throw new ForbiddenError('You do not have permission to delete milestones in this workspace');
    }

    await Milestone.findByIdAndDelete(id);

    // Unlink tasks connected to this milestone to prevent orphans!
    await Task.updateMany({ milestoneId: id }, { $unset: { milestoneId: '' } });

    res.status(200).json({
      success: true,
      data: {
        message: 'Milestone deleted successfully',
      },
    });
  } catch (error) {
    next(error);
  }
};
