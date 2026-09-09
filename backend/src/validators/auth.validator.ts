import { BadRequestError } from '../utils/errors';

export const validateRegisterInput = (body: any) => {
  const { email, password, firstName, lastName } = body;
  const errors: any[] = [];

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || typeof email !== 'string' || !emailRegex.test(email)) {
    errors.push({ field: 'email', message: 'Enter a valid email address' });
  }

  if (!password || typeof password !== 'string' || password.length < 6) {
    errors.push({ field: 'password', message: 'Password must be at least 6 characters' });
  }

  const nameRegex = /^[A-Za-z\s]+$/;
  if (!firstName || typeof firstName !== 'string' || !nameRegex.test(firstName.trim())) {
    errors.push({ field: 'firstName', message: 'First name can only contain letters' });
  }

  if (!lastName || typeof lastName !== 'string' || !nameRegex.test(lastName.trim())) {
    errors.push({ field: 'lastName', message: 'Last name can only contain letters' });
  }

  if (errors.length > 0) {
    throw new BadRequestError('Validation failed', 'VALIDATION_ERROR', errors);
  }
};

export const validateLoginInput = (body: any) => {
  const { email, password } = body;
  const errors: any[] = [];

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || typeof email !== 'string' || !emailRegex.test(email)) {
    errors.push({ field: 'email', message: 'Enter a valid email address' });
  }

  if (!password || typeof password !== 'string') {
    errors.push({ field: 'password', message: 'Password is required' });
  }

  if (errors.length > 0) {
    throw new BadRequestError('Validation failed', 'VALIDATION_ERROR', errors);
  }
};
