import dotenv from 'dotenv';

// Ensure environment variables are loaded
dotenv.config();

export const validateEnv = (): void => {
  if (!process.env.JWT_SECRET?.trim()) {
    throw new Error('FATAL: JWT_SECRET environment variable is mandatory and missing.');
  }
};


export const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('FATAL: JWT_SECRET environment variable is mandatory and missing.');
  }
  return secret;
};
