import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createTask, updateTask, deleteTask } from './task.controller';
import { Task } from '../models/task.model';
import { StartupMember } from '../models/startup-member.model';
import { ForbiddenError, NotFoundError } from '../utils/errors';
import { AuthenticatedRequest } from '../types';

vi.mock('../models/task.model', () => ({
  Task: {
    create: vi.fn(),
    findById: vi.fn(),
    findByIdAndUpdate: vi.fn(),
    findByIdAndDelete: vi.fn(),
  },
}));

vi.mock('../models/startup-member.model', () => ({
  StartupMember: {
    findOne: vi.fn(),
  },
}));

describe('Task Controller Authorization & Error Handling (403 Forbidden)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('createTask', () => {
    it('should throw 403 ForbiddenError if user is not authenticated', async () => {
      const req = { params: { startupId: 'startup-1' }, body: {} } as unknown as AuthenticatedRequest;
      const res = {} as any;
      const next = vi.fn();

      await createTask(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(ForbiddenError));
      expect(next.mock.calls[0][0].statusCode).toBe(403);
    });

    it('should throw 403 ForbiddenError if user is not a member of startup', async () => {
      vi.mocked(StartupMember.findOne).mockResolvedValue(null);

      const req = {
        user: { userId: 'user-1', email: 'user@test.com' },
        params: { startupId: 'startup-1' },
        body: { title: 'New Task' },
      } as unknown as AuthenticatedRequest;
      const res = {} as any;
      const next = vi.fn();

      await createTask(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(ForbiddenError));
      expect(next.mock.calls[0][0].message).toContain('do not have permission');
    });

    it('should throw 403 ForbiddenError if user has VIEWER role', async () => {
      vi.mocked(StartupMember.findOne).mockResolvedValue({
        userId: 'user-1',
        startupId: 'startup-1',
        role: 'VIEWER',
      } as any);

      const req = {
        user: { userId: 'user-1', email: 'user@test.com' },
        params: { startupId: 'startup-1' },
        body: { title: 'New Task' },
      } as unknown as AuthenticatedRequest;
      const res = {} as any;
      const next = vi.fn();

      await createTask(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(ForbiddenError));
      expect(next.mock.calls[0][0].statusCode).toBe(403);
    });

    it('should create task and return 201 when user is authorized MEMBER/OWNER', async () => {
      vi.mocked(StartupMember.findOne).mockResolvedValue({
        userId: 'user-1',
        startupId: 'startup-1',
        role: 'MEMBER',
      } as any);

      vi.mocked(Task.create).mockResolvedValue({
        _id: 'task-1',
        startupId: 'startup-1',
        title: 'New Task',
        status: 'TODO',
      } as any);

      const req = {
        user: { userId: 'user-1', email: 'user@test.com' },
        params: { startupId: 'startup-1' },
        body: { title: 'New Task' },
      } as unknown as AuthenticatedRequest;
      const res = { status: vi.fn().mockReturnThis(), json: vi.fn() } as any;
      const next = vi.fn();

      await createTask(req, res, next);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          data: expect.objectContaining({
            task: expect.objectContaining({ _id: 'task-1' }),
          }),
        })
      );
    });
  });

  describe('updateTask partial update with $set', () => {
    it('should only update provided fields and return 200', async () => {
      vi.mocked(Task.findById).mockResolvedValue({
        _id: 'task-1',
        startupId: 'startup-1',
        title: 'Original Title',
        description: 'Original Description',
      } as any);

      vi.mocked(StartupMember.findOne).mockResolvedValue({
        userId: 'user-1',
        startupId: 'startup-1',
        role: 'MEMBER',
      } as any);

      vi.mocked(Task.findByIdAndUpdate).mockResolvedValue({
        _id: 'task-1',
        title: 'Updated Title',
        description: 'Original Description',
      } as any);

      const req = {
        user: { userId: 'user-1', email: 'user@test.com' },
        params: { id: 'task-1' },
        body: { title: 'Updated Title' }, // Only title updated, description omitted
      } as unknown as AuthenticatedRequest;
      const res = { status: vi.fn().mockReturnThis(), json: vi.fn() } as any;
      const next = vi.fn();

      await updateTask(req, res, next);


      expect(vi.mocked(Task.findByIdAndUpdate)).toHaveBeenCalledWith(
        'task-1',
        { $set: { title: 'Updated Title' } },
        { new: true, runValidators: true }
      );
      expect(res.status).toHaveBeenCalledWith(200);
    });
  });

  describe('deleteTask', () => {
    it('should throw 403 ForbiddenError if user has VIEWER role', async () => {
      vi.mocked(Task.findById).mockResolvedValue({
        _id: 'task-1',
        startupId: 'startup-1',
      } as any);
      vi.mocked(StartupMember.findOne).mockResolvedValue({
        userId: 'user-1',
        startupId: 'startup-1',
        role: 'VIEWER',
      } as any);

      const req = {
        user: { userId: 'user-1', email: 'user@test.com' },
        params: { id: 'task-1' },
      } as unknown as AuthenticatedRequest;
      const next = vi.fn();

      await deleteTask(req, {} as any, next);

      expect(next).toHaveBeenCalledWith(expect.any(ForbiddenError));
      expect(Task.findByIdAndDelete).not.toHaveBeenCalled();
    });

    it('should throw NotFoundError if task does not exist', async () => {
      vi.mocked(Task.findById).mockResolvedValue(null);

      const req = {
        user: { userId: 'user-1', email: 'user@test.com' },
        params: { id: 'missing' },
      } as unknown as AuthenticatedRequest;
      const next = vi.fn();

      await deleteTask(req, {} as any, next);

      expect(next).toHaveBeenCalledWith(expect.any(NotFoundError));
    });
  });
});
