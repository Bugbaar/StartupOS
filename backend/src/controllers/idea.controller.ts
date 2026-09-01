import { Response, NextFunction } from 'express';
import { Idea } from '../models/idea.model';
import { StartupMember } from '../models/startup-member.model';
import { validateCreateIdeaInput, validateUpdateIdeaInput } from '../validators/idea.validator';
import { AuthenticatedRequest } from '../types';
import { NotFoundError, ForbiddenError } from '../utils/errors';

export const createIdea = async (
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
      throw new ForbiddenError('You do not have permission to create ideas in this workspace');
    }

    validateCreateIdeaInput(req.body);
    const { title, description, problem, targetCustomer, solution, priority } = req.body;

    const idea = await Idea.create({
      startupId,
      title,
      description,
      problem,
      targetCustomer,
      solution,
      priority: priority || 'MEDIUM',
      createdBy: userId,
    });

    res.status(201).json({
      success: true,
      data: {
        idea,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getIdeas = async (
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

    const ideas = await Idea.find({ startupId }).populate('createdBy', 'firstName lastName email').sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: {
        ideas,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getIdea = async (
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

    const idea = await Idea.findById(id);
    if (!idea) {
      throw new NotFoundError('Idea not found');
    }

    // Check membership of parent startup
    const membership = await StartupMember.findOne({ startupId: idea.startupId, userId });
    if (!membership) {
      throw new ForbiddenError('You do not have access to this idea');
    }

    res.status(200).json({
      success: true,
      data: {
        idea,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateIdea = async (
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

    const idea = await Idea.findById(id);
    if (!idea) {
      throw new NotFoundError('Idea not found');
    }

    // Check membership and write access
    const membership = await StartupMember.findOne({ startupId: idea.startupId, userId });
    if (!membership || membership.role === 'VIEWER') {
      throw new ForbiddenError('You do not have permission to update ideas in this workspace');
    }

    validateUpdateIdeaInput(req.body);
    const { title, description, problem, targetCustomer, solution, status, priority, validationScore, validationNotes } = req.body;

    const updateFields: Record<string, any> = {};
    if (title !== undefined) updateFields.title = title;
    if (description !== undefined) updateFields.description = description;
    if (problem !== undefined) updateFields.problem = problem;
    if (targetCustomer !== undefined) updateFields.targetCustomer = targetCustomer;
    if (solution !== undefined) updateFields.solution = solution;
    if (status !== undefined) updateFields.status = status;
    if (priority !== undefined) updateFields.priority = priority;
    if (validationScore !== undefined) updateFields.validationScore = validationScore;
    if (validationNotes !== undefined) updateFields.validationNotes = validationNotes;

    const updatedIdea = await Idea.findByIdAndUpdate(
      id,
      { $set: updateFields },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      data: {
        idea: updatedIdea,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteIdea = async (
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

    const idea = await Idea.findById(id);
    if (!idea) {
      throw new NotFoundError('Idea not found');
    }

    // Check membership and write access
    const membership = await StartupMember.findOne({ startupId: idea.startupId, userId });
    if (!membership || membership.role === 'VIEWER') {
      throw new ForbiddenError('You do not have permission to delete ideas in this workspace');
    }

    await Idea.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      data: {
        message: 'Idea deleted successfully',
      },
    });
  } catch (error) {
    next(error);
  }
};
