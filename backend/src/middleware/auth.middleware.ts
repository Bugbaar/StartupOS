import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AuthenticatedRequest, AuthUser } from '../types';
import { UnauthorizedError } from '../utils/errors';

export const protect = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    let token: string | undefined;

    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer')) {
      token = authHeader.split(' ')[1];
    }

    if (!token) {
      throw new UnauthorizedError('Not authorized, no token provided');
    }

    const jwtSecret = process.env.JWT_SECRET || 'startupos_super_secret_jwt_key_998877';

    try {
      const decoded = jwt.verify(token, jwtSecret) as { id: string; email: string };
      req.user = {
        userId: decoded.id,
        email: decoded.email,
      };
      next();
    } catch (err) {
      throw new UnauthorizedError('Not authorized, token validation failed');
    }
  } catch (error) {
    next(error);
  }
};
