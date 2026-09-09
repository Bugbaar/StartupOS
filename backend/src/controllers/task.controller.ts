import { Response, NextFunction } from 'express';
import { Task } from '../models/task.model';
import { Milestone } from '../models/milestone.model';
import { StartupMember } from '../models/startup-member.model';
import { validateCreateTaskInput, validateUpdateTaskInput } from '../validators/task.validator';
import { AuthenticatedRequest } from '../types';
import { NotFoundError, ForbiddenError } from '../utils/errors';

export const createTask = async (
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
      throw new ForbiddenError('You do not have permission to create tasks in this workspace');
    }

    validateCreateTaskInput(req.body);
    const { title, description, status, priority, assignee, dueDate, milestoneId } = req.body;

    if (milestoneId) {
      const milestone = await Milestone.findOne({ _id: milestoneId, startupId });
      if (!milestone) {
        throw new NotFoundError('Milestone not found in this workspace');
      }
    }

    const task = await Task.create({
      startupId,
      title,
      description,
      status: status || 'TODO',
      priority: priority || 'MEDIUM',
      assignee,
      dueDate,
      milestoneId: milestoneId || null,
      createdBy: userId,
    });

    res.status(201).json({
      success: true,
      data: {
        task,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getTasks = async (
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

    // Support optional milestone filtering
    const { milestoneId } = req.query;
    const filter: any = { startupId };
    if (milestoneId) {
      filter.milestoneId = milestoneId;
    }

    const tasks = await Task.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: {
        tasks,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getTask = async (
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

    const task = await Task.findById(id);
    if (!task) {
      throw new NotFoundError('Task not found');
    }

    // Check membership of parent startup
    const membership = await StartupMember.findOne({ startupId: task.startupId, userId });
    if (!membership) {
      throw new ForbiddenError('You do not have access to this task');
    }

    res.status(200).json({
      success: true,
      data: {
        task,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateTask = async (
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

    const task = await Task.findById(id);
    if (!task) {
      throw new NotFoundError('Task not found');
    }

    // Check membership and write access
    const membership = await StartupMember.findOne({ startupId: task.startupId, userId });
    if (!membership || membership.role === 'VIEWER') {
      throw new ForbiddenError('You do not have permission to update tasks in this workspace');
    }

    validateUpdateTaskInput(req.body);
    const { title, description, status, priority, assignee, dueDate, milestoneId } = req.body;

    if (milestoneId) {
      const milestone = await Milestone.findOne({ _id: milestoneId, startupId: task.startupId });
      if (!milestone) {
        throw new NotFoundError('Milestone not found in this workspace');
      }
    }

    const updateFields: Record<string, any> = {};
    if (title !== undefined) updateFields.title = title;
    if (description !== undefined) updateFields.description = description;
    if (status !== undefined) updateFields.status = status;
    if (priority !== undefined) updateFields.priority = priority;
    if (assignee !== undefined) updateFields.assignee = assignee;
    if (dueDate !== undefined) updateFields.dueDate = dueDate;
    if (milestoneId !== undefined) updateFields.milestoneId = milestoneId;

    const updatedTask = await Task.findByIdAndUpdate(
      id,
      { $set: updateFields },
      { new: true, runValidators: true }
    );

    if (!updatedTask) {
      throw new NotFoundError('Task not found');
    }

    res.status(200).json({
      success: true,
      data: {
        task: updatedTask,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteTask = async (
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

    const task = await Task.findById(id);
    if (!task) {
      throw new NotFoundError('Task not found');
    }

    // Check membership and write access
    const membership = await StartupMember.findOne({ startupId: task.startupId, userId });
    if (!membership || membership.role === 'VIEWER') {
      throw new ForbiddenError('You do not have permission to delete tasks in this workspace');
    }

    await Task.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      data: {
        message: 'Task deleted successfully',
      },
    });
  } catch (error) {
    next(error);
  }
};
