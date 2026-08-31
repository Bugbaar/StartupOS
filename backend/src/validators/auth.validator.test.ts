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
        { email: 'invalid-email', password: 'password123', firstName: 'Udit', lastName: 'Pathak' },
        { email: 'user@', password: 'password123', firstName: 'Udit', lastName: 'Pathak' },
        { email: '@domain.com', password: 'password123', firstName: 'Udit', lastName: 'Pathak' },
      ];

      for (const body of invalidBodies) {
        expect(() => validateRegisterInput(body)).toThrow(BadRequestError);
      }
    });

    it('should throw on passwords shorter than 6 characters', () => {
      const body = { email: 'uditpathak65@gmail.com', password: '123', firstName: 'Udit', lastName: 'Pathak' };
      expect(() => validateRegisterInput(body)).toThrow(BadRequestError);
    });

    it('should throw on names containing non-alphabetic characters', () => {
      const invalidBodies = [
        { email: 'uditpathak65@gmail.com', password: 'password123', firstName: 'Udit123', lastName: 'Pathak' },
        { email: 'uditpathak65@gmail.com', password: 'password123', firstName: 'Udit', lastName: 'Pathak!' },
      ];

      for (const body of invalidBodies) {
        expect(() => validateRegisterInput(body)).toThrow(BadRequestError);
      }
    });

    it('should not throw on valid inputs', () => {
      const body = { email: 'uditpathak65@gmail.com', password: 'password123', firstName: 'Udit', lastName: 'Pathak' };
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
      const body = { email: 'uditpathak65@gmail.com' };
      expect(() => validateLoginInput(body)).toThrow(BadRequestError);
    });

    it('should not throw on valid inputs', () => {
      const body = { email: 'uditpathak65@gmail.com', password: 'password123' };
      expect(() => validateLoginInput(body)).not.toThrow();
    });
  });
});
