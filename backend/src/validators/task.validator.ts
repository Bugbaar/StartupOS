import { BadRequestError } from '../utils/errors';

export const validateCreateTaskInput = (body: any) => {
  const { title, dueDate } = body;
  const errors: any[] = [];

  if (!title || typeof title !== 'string' || title.trim() === '') {
    errors.push({ field: 'title', message: 'Task title is required' });
  }

  if (dueDate) {
    const date = new Date(dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (date < today) {
      errors.push({ field: 'dueDate', message: 'Due date cannot be in the past' });
    }
  }

  if (errors.length > 0) {
    throw new BadRequestError('Validation failed', 'VALIDATION_ERROR', errors);
  }
};

export const validateUpdateTaskInput = (body: any) => {
  const { title, status, priority, dueDate } = body;
  const errors: any[] = [];

  if (title !== undefined && (typeof title !== 'string' || title.trim() === '')) {
    errors.push({ field: 'title', message: 'Title cannot be empty' });
  }

  const validStatuses = ['BACKLOG', 'TODO', 'IN_PROGRESS', 'DONE'];
  if (status !== undefined && !validStatuses.includes(status)) {
    errors.push({ field: 'status', message: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
  }

  const validPriorities = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];
  if (priority !== undefined && !validPriorities.includes(priority)) {
    errors.push({ field: 'priority', message: `Invalid priority. Must be one of: ${validPriorities.join(', ')}` });
  }

  if (dueDate) {
    const date = new Date(dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (date < today) {
      errors.push({ field: 'dueDate', message: 'Due date cannot be in the past' });
    }
  }

  if (errors.length > 0) {
    throw new BadRequestError('Validation failed', 'VALIDATION_ERROR', errors);
  }
};
