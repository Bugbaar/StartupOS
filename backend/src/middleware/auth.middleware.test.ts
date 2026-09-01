import { describe, it, expect, vi, beforeEach } from 'vitest';
import jwt from 'jsonwebtoken';
import { protect } from './auth.middleware';
import { UnauthorizedError } from '../utils/errors';
import { AuthenticatedRequest } from '../types';

describe('Auth Middleware (protect)', () => {
  const mockJwtSecret = 'test_secret_for_vitest_runs_12345';

  beforeEach(() => {
    process.env.JWT_SECRET = mockJwtSecret;
    vi.clearAllMocks();
  });

  it('should throw 401 UnauthorizedError when no Authorization header is present', async () => {
    const req = { headers: {} } as unknown as AuthenticatedRequest;
    const res = {} as any;
    const next = vi.fn();

    await protect(req, res, next);

    expect(next).toHaveBeenCalledWith(expect.any(UnauthorizedError));
    const error = next.mock.calls[0][0];
    expect(error.statusCode).toBe(401);
    expect(error.message).toBe('Not authorized, no token provided');
  });

  it('should throw 401 UnauthorizedError when Authorization header does not start with Bearer', async () => {
    const req = {
      headers: { authorization: 'Basic dXNlcjpwYXNz' },
    } as unknown as AuthenticatedRequest;
    const res = {} as any;
    const next = vi.fn();

    await protect(req, res, next);

    expect(next).toHaveBeenCalledWith(expect.any(UnauthorizedError));
    const error = next.mock.calls[0][0];
    expect(error.statusCode).toBe(401);
    expect(error.message).toBe('Not authorized, no token provided');
  });

  it('should throw 401 UnauthorizedError when token is invalid or tampered', async () => {
    const req = {
      headers: { authorization: 'Bearer invalid.jwt.token' },
    } as unknown as AuthenticatedRequest;
    const res = {} as any;
    const next = vi.fn();

    await protect(req, res, next);

    expect(next).toHaveBeenCalledWith(expect.any(UnauthorizedError));
    const error = next.mock.calls[0][0];
    expect(error.statusCode).toBe(401);
    expect(error.message).toBe('Not authorized, token validation failed');
  });

  it('should throw 401 UnauthorizedError when token is signed with a different secret', async () => {
    const foreignToken = jwt.sign(
      { id: 'user-123', email: 'user@example.com' },
      'wrong_secret_key'
    );
    const req = {
      headers: { authorization: `Bearer ${foreignToken}` },
    } as unknown as AuthenticatedRequest;
    const res = {} as any;
    const next = vi.fn();

    await protect(req, res, next);

    expect(next).toHaveBeenCalledWith(expect.any(UnauthorizedError));
    const error = next.mock.calls[0][0];
    expect(error.statusCode).toBe(401);
  });

  it('should populate req.user and call next() on valid token', async () => {
    const validToken = jwt.sign(
      { id: 'user-123', email: 'valid@startupos.dev' },
      mockJwtSecret
    );
    const req = {
      headers: { authorization: `Bearer ${validToken}` },
    } as unknown as AuthenticatedRequest;
    const res = {} as any;
    const next = vi.fn();


    await protect(req, res, next);

    expect(next).toHaveBeenCalledWith();
    expect(req.user).toEqual({
      userId: 'user-123',
      email: 'valid@startupos.dev',
    });
  });
});
