import { BadRequestError } from '../utils/errors';

export const validateCreateIdeaInput = (body: any) => {
  const { title, description } = body;
  const errors: any[] = [];

  if (!title || typeof title !== 'string' || title.trim() === '') {
    errors.push({ field: 'title', message: 'Idea title is required' });
  } else if (title.length > 80) {
    errors.push({ field: 'title', message: 'Title must be under 80 characters' });
  }

  if (!description || typeof description !== 'string' || description.trim() === '') {
    errors.push({ field: 'description', message: 'Idea description is required' });
  } else if (description.length > 500) {
    errors.push({ field: 'description', message: 'Description must be under 500 characters' });
  }

  if (errors.length > 0) {
    throw new BadRequestError('Validation failed', 'VALIDATION_ERROR', errors);
  }
};

export const validateUpdateIdeaInput = (body: any) => {
  const { title, description, status, priority, validationScore } = body;
  const errors: any[] = [];

  if (title !== undefined && (typeof title !== 'string' || title.trim() === '')) {
    errors.push({ field: 'title', message: 'Title cannot be empty' });
  } else if (title && title.length > 80) {
    errors.push({ field: 'title', message: 'Title must be under 80 characters' });
  }

  if (description !== undefined && (typeof description !== 'string' || description.trim() === '')) {
    errors.push({ field: 'description', message: 'Description cannot be empty' });
  } else if (description && description.length > 500) {
    errors.push({ field: 'description', message: 'Description must be under 500 characters' });
  }

  const validStatuses = ['RAW', 'VALIDATING', 'VALIDATED', 'REJECTED'];
  if (status !== undefined && !validStatuses.includes(status)) {
    errors.push({ field: 'status', message: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
  }

  const validPriorities = ['LOW', 'MEDIUM', 'HIGH'];
  if (priority !== undefined && !validPriorities.includes(priority)) {
    errors.push({ field: 'priority', message: `Invalid priority. Must be one of: ${validPriorities.join(', ')}` });
  }

  if (validationScore !== undefined && (typeof validationScore !== 'number' || validationScore < 0 || validationScore > 100)) {
    errors.push({ field: 'validationScore', message: 'Validation score must be a number between 0 and 100' });
  }

  if (errors.length > 0) {
    throw new BadRequestError('Validation failed', 'VALIDATION_ERROR', errors);
  }
};
