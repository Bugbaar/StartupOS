import { describe, it, expect } from 'vitest';
import { validateRegisterInput, validateLoginInput } from './auth.validator';
import { BadRequestError } from '../utils/errors';

describe('Auth Inputs Validator Edge Cases', () => {
  describe('validateRegisterInput', () => {
    it('should throw BadRequestError on empty form submission', () => {
      expect(() => validateRegisterInput({})).toThrow(BadRequestError);
    });

    it('should throw on invalid email address formats', () => {
      const invalidBodies = [
        { email: 'invalid-email', password: 'password123', firstName: 'John', lastName: 'Doe' },
        { email: 'user@', password: 'password123', firstName: 'John', lastName: 'Doe' },
        { email: '@domain.com', password: 'password123', firstName: 'John', lastName: 'Doe' },
      ];

      for (const body of invalidBodies) {
        expect(() => validateRegisterInput(body)).toThrow(BadRequestError);
      }
    });

    it('should throw on passwords shorter than 6 characters', () => {
      const body = { email: 'user@startupos.dev', password: '123', firstName: 'John', lastName: 'Doe' };
      expect(() => validateRegisterInput(body)).toThrow(BadRequestError);
    });

    it('should throw on names containing non-alphabetic characters', () => {
      const invalidBodies = [
        { email: 'user@startupos.dev', password: 'password123', firstName: 'John123', lastName: 'Doe' },
        { email: 'user@startupos.dev', password: 'password123', firstName: 'John', lastName: 'Doe!' },
      ];

      for (const body of invalidBodies) {
        expect(() => validateRegisterInput(body)).toThrow(BadRequestError);
      }
    });

    it('should not throw on valid inputs', () => {
      const body = { email: 'user@startupos.dev', password: 'password123', firstName: 'John', lastName: 'Doe' };
      expect(() => validateRegisterInput(body)).not.toThrow();
    });
  });

  describe('validateLoginInput', () => {
    it('should throw BadRequestError on empty login submission', () => {
      expect(() => validateLoginInput({})).toThrow(BadRequestError);
    });

    it('should throw on invalid email formats', () => {
      const body = { email: 'not-an-email', password: 'password123' };
      expect(() => validateLoginInput(body)).toThrow(BadRequestError);
    });

    it('should throw when password is not provided', () => {
      const body = { email: 'user@startupos.dev' };
      expect(() => validateLoginInput(body)).toThrow(BadRequestError);
    });

    it('should not throw on valid inputs', () => {
      const body = { email: 'user@startupos.dev', password: 'password123' };
      expect(() => validateLoginInput(body)).not.toThrow();
    });
  });
});

