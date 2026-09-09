import { BadRequestError } from '../utils/errors';

export const parseLocalDate = (dateVal: any): Date | null => {
  if (!dateVal) return null;
  if (dateVal instanceof Date) {
    return isNaN(dateVal.getTime()) ? null : dateVal;
  }
  if (typeof dateVal === 'string') {
    const trimmed = dateVal.trim();
    if (!trimmed) return null;
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
    if (match) {
      const year = parseInt(match[1], 10);
      const month = parseInt(match[2], 10) - 1;
      const day = parseInt(match[3], 10);
      const d = new Date(year, month, day);
      if (d.getFullYear() === year && d.getMonth() === month && d.getDate() === day) {
        return d;
      }
      return null;
    }
    const parsed = new Date(trimmed);
    return isNaN(parsed.getTime()) ? null : parsed;
  }
  return null;
};

export const validateCreateTaskInput = (body: any) => {
  const { title, dueDate } = body;
  const errors: any[] = [];

  if (!title || typeof title !== 'string' || title.trim() === '') {
    errors.push({ field: 'title', message: 'Task title is required' });
  }

  if (dueDate) {
    const date = parseLocalDate(dueDate);
    if (!date) {
      errors.push({ field: 'dueDate', message: 'Invalid due date format' });
    } else {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (date < today) {
        errors.push({ field: 'dueDate', message: 'Due date cannot be in the past' });
      }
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
    const date = parseLocalDate(dueDate);
    if (!date) {
      errors.push({ field: 'dueDate', message: 'Invalid due date format' });
    } else {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (date < today) {
        errors.push({ field: 'dueDate', message: 'Due date cannot be in the past' });
      }
    }
  }

  if (errors.length > 0) {
    throw new BadRequestError('Validation failed', 'VALIDATION_ERROR', errors);
  }
};
