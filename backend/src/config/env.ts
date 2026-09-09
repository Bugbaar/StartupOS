import dotenv from 'dotenv';

// Ensure environment variables are loaded
dotenv.config();

export const validateEnv = (): void => {
  const jwtSecret = process.env.JWT_SECRET?.trim();
  if (!jwtSecret || jwtSecret === 'your_jwt_secret_here') {
    throw new Error('FATAL: JWT_SECRET environment variable is mandatory and missing.');
  }
};

export const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET?.trim();
  if (!secret || secret === 'your_jwt_secret_here') {
    throw new Error('FATAL: JWT_SECRET environment variable is mandatory and missing.');
  }
  return secret;
};

export const getGoogleClientId = (): string => {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  if (!clientId || clientId === 'your_google_client_id_here') {
    throw new Error('FATAL: GOOGLE_CLIENT_ID environment variable is mandatory and missing.');
  }
  return clientId;
};
