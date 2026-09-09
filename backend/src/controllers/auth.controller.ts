import { Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import { User } from '../models/user.model';
import { validateRegisterInput, validateLoginInput } from '../validators/auth.validator';
import { BadRequestError, UnauthorizedError } from '../utils/errors';
import { AuthenticatedRequest } from '../types';
import { getJwtSecret, getGoogleClientId } from '../config/env';

const googleClient = new OAuth2Client();

const generateToken = (id: string, email: string): string => {
  const secret = getJwtSecret();
  const expires = process.env.JWT_EXPIRES_IN || '7d';
  return jwt.sign({ id, email }, secret, { expiresIn: expires as any });
};

export const register = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    validateRegisterInput(req.body);
    const { email, password, firstName, lastName } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new BadRequestError('User already exists with this email', 'EMAIL_ALREADY_EXISTS');
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = await User.create({
      email,
      passwordHash,
      firstName,
      lastName,
    });

    const token = generateToken(newUser._id.toString(), newUser.email);

    res.status(201).json({
      success: true,
      data: {
        token,
        user: {
          id: newUser._id,
          email: newUser.email,
          firstName: newUser.firstName,
          lastName: newUser.lastName,
          currentStartupId: newUser.currentStartupId,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    validateLoginInput(req.body);
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const token = generateToken(user._id.toString(), user.email);

    res.status(200).json({
      success: true,
      data: {
        token,
        user: {
          id: user._id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          currentStartupId: user.currentStartupId,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new UnauthorizedError('Not authenticated');
    }

    const user = await User.findById(req.user.userId).select('-passwordHash');
    if (!user) {
      throw new UnauthorizedError('User session not found');
    }

    res.status(200).json({
      success: true,
      data: {
        user: {
          id: user._id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          currentStartupId: user.currentStartupId,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const googleAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { token } = req.body;
    
    if (!token) {
      throw new BadRequestError('Google token is required', 'TOKEN_REQUIRED');
    }

    const clientId = getGoogleClientId();
    let payload;

    try {
      const ticket = await googleClient.verifyIdToken({
        idToken: token,
        audience: clientId,
      });
      payload = ticket.getPayload();
    } catch (verifyError) {
      throw new UnauthorizedError('Invalid Google credential token');
    }

    if (!payload) {
      throw new UnauthorizedError('Invalid Google credential payload');
    }

    if (payload.email_verified !== true) {
      throw new UnauthorizedError('Google email is not verified');
    }

    const email = payload.email;
    const firstName = payload.given_name || 'Founding';
    const lastName = payload.family_name || 'Member';

    if (!email) {
      throw new BadRequestError('Could not retrieve email from Google credential', 'EMAIL_REQUIRED');
    }

    let user = await User.findOne({ email });
    
    if (!user) {
      // User doesn't exist, create a new one with a cryptographically secure random password
      const salt = await bcrypt.genSalt(10);
      const randomPassword = crypto.randomBytes(32).toString('hex');
      const passwordHash = await bcrypt.hash(randomPassword, salt);

      user = await User.create({
        email,
        passwordHash,
        firstName,
        lastName,
      });
    }

    const jwtToken = generateToken(user._id.toString(), user.email);

    res.status(200).json({
      success: true,
      data: {
        token: jwtToken,
        user: {
          id: user._id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          currentStartupId: user.currentStartupId,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

