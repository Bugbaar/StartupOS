import { Request } from 'express';
import { Schema } from 'mongoose';
import { MemberRole } from '../models/startup-member.model';

export interface AuthUser {
  userId: string;
  email: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
}

export interface StartupRequest extends AuthenticatedRequest {
  memberRole?: MemberRole;
}
