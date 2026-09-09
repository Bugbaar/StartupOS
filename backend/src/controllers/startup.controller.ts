import { Response, NextFunction } from 'express';
import { Startup } from '../models/startup.model';
import { StartupMember } from '../models/startup-member.model';
import { User } from '../models/user.model';
import { validateCreateStartupInput, validateUpdateStartupInput } from '../validators/startup.validator';
import { AuthenticatedRequest } from '../types';
import { NotFoundError, ForbiddenError, BadRequestError } from '../utils/errors';

export const createStartup = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new ForbiddenError('Not authorized');
    }

    validateCreateStartupInput(req.body);
    const { name, tagline, description, industry, stage, website, teamSize } = req.body;
    const userId = req.user.userId;

    // Create the startup
    const startup = await Startup.create({
      name,
      tagline,
      description,
      industry,
      stage,
      website,
      teamSize: teamSize || 1,
      ownerId: userId,
    });

    // Create the OWNER member entry
    await StartupMember.create({
      startupId: startup._id,
      userId,
      role: 'OWNER',
    });

    // Set user's current startup id to this one
    await User.findByIdAndUpdate(userId, { currentStartupId: startup._id });

    res.status(201).json({
      success: true,
      data: {
        startup,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getStartups = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new ForbiddenError('Not authorized');
    }

    const userId = req.user.userId;

    // Find all member entries for this user
    const memberships = await StartupMember.find({ userId }).populate('startupId');

    // Filter out memberships where the startup was deleted or not populated
    const startups = memberships
      .map((m) => m.startupId)
      .filter((s) => s !== null);

    res.status(200).json({
      success: true,
      data: {
        startups,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getStartup = async (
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

    // Validate membership
    const membership = await StartupMember.findOne({ startupId: id, userId });
    if (!membership) {
      throw new ForbiddenError('You are not a member of this startup');
    }

    const startup = await Startup.findById(id);
    if (!startup) {
      throw new NotFoundError('Startup not found');
    }

    res.status(200).json({
      success: true,
      data: {
        startup,
        role: membership.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateStartup = async (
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

    // Verify membership role - only OWNER and ADMIN can update
    const membership = await StartupMember.findOne({ startupId: id, userId });
    if (!membership || (membership.role !== 'OWNER' && membership.role !== 'ADMIN')) {
      throw new ForbiddenError('Only startup owners and admins can update settings');
    }

    validateUpdateStartupInput(req.body);
    const { name, tagline, description, industry, stage, website, teamSize } = req.body;

    const updateFields: Record<string, any> = {};
    if (name !== undefined) updateFields.name = name;
    if (tagline !== undefined) updateFields.tagline = tagline;
    if (description !== undefined) updateFields.description = description;
    if (industry !== undefined) updateFields.industry = industry;
    if (stage !== undefined) updateFields.stage = stage;
    if (website !== undefined) updateFields.website = website;
    if (teamSize !== undefined) updateFields.teamSize = teamSize;

    const startup = await Startup.findByIdAndUpdate(
      id,
      { $set: updateFields },
      { new: true, runValidators: true }
    );

    if (!startup) {
      throw new NotFoundError('Startup not found');
    }

    res.status(200).json({
      success: true,
      data: {
        startup,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteStartup = async (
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

    // Verify membership role - only OWNER can delete
    const membership = await StartupMember.findOne({ startupId: id, userId });
    if (!membership || membership.role !== 'OWNER') {
      throw new ForbiddenError('Only the startup owner can delete the workspace');
    }

    const startup = await Startup.findByIdAndDelete(id);
    if (!startup) {
      throw new NotFoundError('Startup not found');
    }

    // Clean up members
    await StartupMember.deleteMany({ startupId: id });

    // Reset user's current startup id if it was this one
    await User.updateMany({ currentStartupId: id }, { $unset: { currentStartupId: '' } });

    res.status(200).json({
      success: true,
      data: {
        message: 'Startup deleted successfully',
      },
    });
  } catch (error) {
    next(error);
  }
};
