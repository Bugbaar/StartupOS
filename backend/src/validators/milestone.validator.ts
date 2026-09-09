import { BadRequestError } from '../utils/errors';
import { parseLocalDate } from './task.validator';

export const validateCreateMilestoneInput = (body: any) => {
  const { title, startDate, dueDate } = body;
  const errors: any[] = [];

  if (!title || typeof title !== 'string' || title.trim() === '') {
    errors.push({ field: 'title', message: 'Milestone title is required' });
  }

  const start = startDate ? parseLocalDate(startDate) : null;
  const due = dueDate ? parseLocalDate(dueDate) : null;

  if (startDate && !start) {
    errors.push({ field: 'startDate', message: 'Invalid start date format' });
  }
  if (dueDate && !due) {
    errors.push({ field: 'dueDate', message: 'Invalid due date format' });
  }

  if (start && due && start > due) {
    errors.push({ field: 'dueDate', message: 'Start date cannot be after the due date' });
  }

  if (errors.length > 0) {
    throw new BadRequestError('Validation failed', 'VALIDATION_ERROR', errors);
  }
};

export const validateUpdateMilestoneInput = (body: any) => {
  const { title, status, startDate, dueDate } = body;
  const errors: any[] = [];

  if (title !== undefined && (typeof title !== 'string' || title.trim() === '')) {
    errors.push({ field: 'title', message: 'Title cannot be empty' });
  }

  const validStatuses = ['PLANNED', 'IN_PROGRESS', 'COMPLETED', 'AT_RISK'];
  if (status !== undefined && !validStatuses.includes(status)) {
    errors.push({ field: 'status', message: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
  }

  const start = startDate ? parseLocalDate(startDate) : null;
  const due = dueDate ? parseLocalDate(dueDate) : null;

  if (startDate !== undefined && startDate !== null && startDate !== '' && !start) {
    errors.push({ field: 'startDate', message: 'Invalid start date format' });
  }
  if (dueDate !== undefined && dueDate !== null && dueDate !== '' && !due) {
    errors.push({ field: 'dueDate', message: 'Invalid due date format' });
  }

  if (start && due && start > due) {
    errors.push({ field: 'dueDate', message: 'Start date cannot be after the due date' });
  }

  if (errors.length > 0) {
    throw new BadRequestError('Validation failed', 'VALIDATION_ERROR', errors);
  }
};
