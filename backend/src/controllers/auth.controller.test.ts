import { describe, it, expect, vi, beforeEach } from 'vitest';
import bcrypt from 'bcryptjs';
import { User } from '../models/user.model';
import { BadRequestError, UnauthorizedError } from '../utils/errors';
import { AuthenticatedRequest } from '../types';

const { mockVerifyIdToken } = vi.hoisted(() => {
  return {
    mockVerifyIdToken: vi.fn(),
  };
});

// Mock User model
vi.mock('../models/user.model', () => ({
  User: {
    findOne: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
  },
}));

// Mock google-auth-library
vi.mock('google-auth-library', () => ({
  OAuth2Client: vi.fn().mockImplementation(() => ({
    verifyIdToken: mockVerifyIdToken,
  })),
}));

import { register, login, getMe, googleAuth } from './auth.controller';


describe('Auth Controller Tests & Error Handling', () => {
  const mockJwtSecret = 'test_jwt_secret_998877';

  beforeEach(() => {
    process.env.JWT_SECRET = mockJwtSecret;
    process.env.GOOGLE_CLIENT_ID = 'test-google-client-id';
    vi.clearAllMocks();
  });

  describe('register', () => {
    it('should throw 400 BadRequestError if user already exists', async () => {
      vi.mocked(User.findOne).mockResolvedValue({ _id: 'existing-id' } as any);

      const req = {
        body: {
          email: 'existing@example.com',
          password: 'password123',
          firstName: 'John',
          lastName: 'Doe',
        },
      } as unknown as AuthenticatedRequest;
      const res = { status: vi.fn().mockReturnThis(), json: vi.fn() } as any;
      const next = vi.fn();

      await register(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(BadRequestError));
      const error = next.mock.calls[0][0];
      expect(error.statusCode).toBe(400);
      expect(error.errorCode).toBe('EMAIL_ALREADY_EXISTS');
    });

    it('should successfully register new user and return 201', async () => {
      vi.mocked(User.findOne).mockResolvedValue(null);
      vi.mocked(User.create).mockResolvedValue({
        _id: 'new-user-id',
        email: 'newuser@example.com',
        firstName: 'Jane',
        lastName: 'Doe',
        currentStartupId: null,
      } as any);

      const req = {
        body: {
          email: 'newuser@example.com',
          password: 'password123',
          firstName: 'Jane',
          lastName: 'Doe',
        },
      } as unknown as AuthenticatedRequest;
      const res = { status: vi.fn().mockReturnThis(), json: vi.fn() } as any;
      const next = vi.fn();

      await register(req, res, next);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          data: expect.objectContaining({
            token: expect.any(String),
            user: expect.objectContaining({
              email: 'newuser@example.com',
              firstName: 'Jane',
            }),
          }),
        })
      );
    });
  });

  describe('login', () => {
    it('should throw 401 UnauthorizedError when user is not found', async () => {
      vi.mocked(User.findOne).mockResolvedValue(null);

      const req = {
        body: { email: 'notfound@example.com', password: 'password123' },
      } as unknown as AuthenticatedRequest;
      const res = { status: vi.fn().mockReturnThis(), json: vi.fn() } as any;
      const next = vi.fn();

      await login(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(UnauthorizedError));
      const error = next.mock.calls[0][0];
      expect(error.statusCode).toBe(401);
      expect(error.message).toBe('Invalid email or password');
    });

    it('should throw 401 UnauthorizedError when password does not match', async () => {
      const salt = await bcrypt.genSalt(10);
      const hash = await bcrypt.hash('correctpassword', salt);
      vi.mocked(User.findOne).mockResolvedValue({
        _id: 'user-id',
        email: 'test@example.com',
        passwordHash: hash,
      } as any);

      const req = {
        body: { email: 'test@example.com', password: 'wrongpassword' },
      } as unknown as AuthenticatedRequest;
      const res = { status: vi.fn().mockReturnThis(), json: vi.fn() } as any;
      const next = vi.fn();

      await login(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(UnauthorizedError));
      const error = next.mock.calls[0][0];
      expect(error.statusCode).toBe(401);
      expect(error.message).toBe('Invalid email or password');
    });

    it('should return 200 and auth token on successful login', async () => {
      const salt = await bcrypt.genSalt(10);
      const hash = await bcrypt.hash('correctpassword', salt);
      vi.mocked(User.findOne).mockResolvedValue({
        _id: 'user-id-123',
        email: 'test@example.com',
        passwordHash: hash,
        firstName: 'John',
        lastName: 'Doe',
        currentStartupId: 'startup-1',
      } as any);

      const req = {
        body: { email: 'test@example.com', password: 'correctpassword' },
      } as unknown as AuthenticatedRequest;
      const res = { status: vi.fn().mockReturnThis(), json: vi.fn() } as any;
      const next = vi.fn();

      await login(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          data: expect.objectContaining({
            token: expect.any(String),
            user: expect.objectContaining({
              id: 'user-id-123',
              email: 'test@example.com',
            }),
          }),
        })
      );
    });
  });

  describe('getMe', () => {
    it('should throw 401 UnauthorizedError when req.user is missing', async () => {
      const req = {} as unknown as AuthenticatedRequest;
      const res = { status: vi.fn().mockReturnThis(), json: vi.fn() } as any;
      const next = vi.fn();

      await getMe(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(UnauthorizedError));
      const error = next.mock.calls[0][0];
      expect(error.statusCode).toBe(401);
      expect(error.message).toBe('Not authenticated');
    });

    it('should throw 401 UnauthorizedError when user session not found in database', async () => {
      const req = { user: { userId: 'non-existent-user', email: 'user@test.com' } } as unknown as AuthenticatedRequest;
      vi.mocked(User.findById).mockReturnValue({
        select: vi.fn().mockResolvedValue(null),
      } as any);
      const res = { status: vi.fn().mockReturnThis(), json: vi.fn() } as any;
      const next = vi.fn();

      await getMe(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(UnauthorizedError));
      const error = next.mock.calls[0][0];
      expect(error.statusCode).toBe(401);
      expect(error.message).toBe('User session not found');
    });

    it('should return 200 with user profile on valid session', async () => {
      const req = { user: { userId: 'valid-user-id', email: 'user@test.com' } } as unknown as AuthenticatedRequest;
      vi.mocked(User.findById).mockReturnValue({
        select: vi.fn().mockResolvedValue({
          _id: 'valid-user-id',
          email: 'user@test.com',
          firstName: 'Alex',
          lastName: 'Morgan',
          currentStartupId: 'startup-xyz',
        }),
      } as any);
      const res = { status: vi.fn().mockReturnThis(), json: vi.fn() } as any;
      const next = vi.fn();

      await getMe(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: {
          user: {
            id: 'valid-user-id',
            email: 'user@test.com',
            firstName: 'Alex',
            lastName: 'Morgan',
            currentStartupId: 'startup-xyz',
          },
        },
      });
    });
  });

  describe('googleAuth', () => {
    it('should throw 400 BadRequestError if token is missing', async () => {
      const req = { body: {} } as unknown as AuthenticatedRequest;
      const res = { status: vi.fn().mockReturnThis(), json: vi.fn() } as any;
      const next = vi.fn();

      await googleAuth(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(BadRequestError));
      const error = next.mock.calls[0][0];
      expect(error.statusCode).toBe(400);
      expect(error.errorCode).toBe('TOKEN_REQUIRED');
    });

    it('should throw 401 UnauthorizedError if Google token verification fails', async () => {
      mockVerifyIdToken.mockRejectedValue(new Error('Invalid signature'));

      const req = { body: { token: 'invalid-google-token' } } as unknown as AuthenticatedRequest;
      const res = { status: vi.fn().mockReturnThis(), json: vi.fn() } as any;
      const next = vi.fn();

      await googleAuth(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(UnauthorizedError));
      const error = next.mock.calls[0][0];
      expect(error.statusCode).toBe(401);
      expect(error.message).toBe('Invalid Google credential token');
    });

    it('should throw 401 UnauthorizedError if payload is missing or invalid', async () => {
      mockVerifyIdToken.mockResolvedValue({
        getPayload: () => null,
      });

      const req = { body: { token: 'some-token' } } as unknown as AuthenticatedRequest;
      const res = { status: vi.fn().mockReturnThis(), json: vi.fn() } as any;
      const next = vi.fn();

      await googleAuth(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(UnauthorizedError));
      const error = next.mock.calls[0][0];
      expect(error.statusCode).toBe(401);
      expect(error.message).toBe('Invalid Google credential payload');
    });

    it('should throw 401 UnauthorizedError if email_verified is not true', async () => {
      mockVerifyIdToken.mockResolvedValue({
        getPayload: () => ({
          email: 'unverified@example.com',
          email_verified: false,
        }),
      });

      const req = { body: { token: 'unverified-token' } } as unknown as AuthenticatedRequest;
      const res = { status: vi.fn().mockReturnThis(), json: vi.fn() } as any;
      const next = vi.fn();

      await googleAuth(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(UnauthorizedError));
      const error = next.mock.calls[0][0];
      expect(error.statusCode).toBe(401);
      expect(error.message).toBe('Google email is not verified');
    });

    it('should authenticate successfully with verified Google token', async () => {
      mockVerifyIdToken.mockResolvedValue({
        getPayload: () => ({
          email: 'googleuser@example.com',
          email_verified: true,
          given_name: 'Google',
          family_name: 'User',
        }),
      });

      vi.mocked(User.findOne).mockResolvedValue({
        _id: 'google-user-id',
        email: 'googleuser@example.com',
        firstName: 'Google',
        lastName: 'User',
        currentStartupId: 'startup-abc',
      } as any);

      const req = { body: { token: 'valid-google-token' } } as unknown as AuthenticatedRequest;
      const res = { status: vi.fn().mockReturnThis(), json: vi.fn() } as any;
      const next = vi.fn();


      await googleAuth(req, res, next);

      expect(mockVerifyIdToken).toHaveBeenCalledWith({
        idToken: 'valid-google-token',
        audience: 'test-google-client-id',
      });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          data: expect.objectContaining({
            token: expect.any(String),
            user: expect.objectContaining({
              email: 'googleuser@example.com',
            }),
          }),
        })
      );
    });
  });
});
