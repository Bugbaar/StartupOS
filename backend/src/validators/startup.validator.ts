import { BadRequestError } from '../utils/errors';

export const validateCreateStartupInput = (body: any) => {
  const { name, stage, website, teamSize } = body;
  const errors: any[] = [];

  if (!name || typeof name !== 'string' || name.trim() === '') {
    errors.push({ field: 'name', message: 'Startup name is required' });
  } else if (name.length > 50) {
    errors.push({ field: 'name', message: 'Startup name must be under 50 characters' });
  }

  const validStages = ['IDEA', 'PRE_SEED', 'SEED', 'EARLY_STAGE', 'GROWTH'];
  if (stage && !validStages.includes(stage)) {
    errors.push({ field: 'stage', message: `Invalid stage. Must be one of: ${validStages.join(', ')}` });
  }

  if (website && typeof website === 'string' && website.trim() !== '') {
    const urlRegex = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([\/\w .-]*)*\/?$/;
    if (!urlRegex.test(website.trim())) {
      errors.push({ field: 'website', message: 'Enter a valid website URL' });
    }
  }

  if (teamSize !== undefined && (typeof teamSize !== 'number' || teamSize < 1 || !Number.isInteger(teamSize))) {
    errors.push({ field: 'teamSize', message: 'Team size must be an integer at least 1' });
  }

  if (errors.length > 0) {
    throw new BadRequestError('Validation failed', 'VALIDATION_ERROR', errors);
  }
};

export const validateUpdateStartupInput = (body: any) => {
  const { name, stage, website, teamSize } = body;
  const errors: any[] = [];

  if (name !== undefined && (typeof name !== 'string' || name.trim() === '')) {
    errors.push({ field: 'name', message: 'Startup name cannot be empty' });
  } else if (name && name.length > 50) {
    errors.push({ field: 'name', message: 'Startup name must be under 50 characters' });
  }

  const validStages = ['IDEA', 'PRE_SEED', 'SEED', 'EARLY_STAGE', 'GROWTH'];
  if (stage !== undefined && !validStages.includes(stage)) {
    errors.push({ field: 'stage', message: `Invalid stage. Must be one of: ${validStages.join(', ')}` });
  }

  if (website && typeof website === 'string' && website.trim() !== '') {
    const urlRegex = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([\/\w .-]*)*\/?$/;
    if (!urlRegex.test(website.trim())) {
      errors.push({ field: 'website', message: 'Enter a valid website URL' });
    }
  }

  if (teamSize !== undefined && (typeof teamSize !== 'number' || teamSize < 1 || !Number.isInteger(teamSize))) {
    errors.push({ field: 'teamSize', message: 'Team size must be an integer at least 1' });
  }

  if (errors.length > 0) {
    throw new BadRequestError('Validation failed', 'VALIDATION_ERROR', errors);
  }
};
