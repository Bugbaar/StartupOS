export interface ValidationResult {
  isValid: boolean;
  message: string;
}

export const validateEmail = (email: string): ValidationResult => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    return { isValid: false, message: 'Enter a valid email address' };
  }
  return { isValid: true, message: '' };
};

export const validatePassword = (password: string): ValidationResult => {
  if (!password || password.length < 6) {
    return { isValid: false, message: 'Password must be at least 6 characters' };
  }
  return { isValid: true, message: '' };
};

export const validateName = (name: string, fieldName = 'Name'): ValidationResult => {
  const trimmed = name.trim();
  if (!trimmed) {
    return { isValid: false, message: `${fieldName} is required` };
  }
  const nameRegex = /^[A-Za-z\s]+$/;
  if (!nameRegex.test(trimmed)) {
    return { isValid: false, message: `${fieldName} can only contain letters` };
  }
  return { isValid: true, message: '' };
};

export const validateWebsite = (website: string): ValidationResult => {
  const trimmed = website.trim();
  if (!trimmed) {
    return { isValid: true, message: '' }; // Optional field
  }
  const urlRegex = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([\/\w .-]*)*\/?$/;
  if (!urlRegex.test(trimmed)) {
    return { isValid: false, message: 'Enter a valid website URL' };
  }
  return { isValid: true, message: '' };
};

export const validateTeamSize = (teamSize: number): ValidationResult => {
  if (isNaN(teamSize) || teamSize < 1 || !Number.isInteger(teamSize)) {
    return { isValid: false, message: 'Team size must be an integer at least 1' };
  }
  return { isValid: true, message: '' };
};

export const validateStartupName = (name: string): ValidationResult => {
  if (!name || name.trim() === '') {
    return { isValid: false, message: 'Startup name is required' };
  }
  if (name.length > 50) {
    return { isValid: false, message: 'Startup name must be under 50 characters' };
  }
  return { isValid: true, message: '' };
};

export const validateIdea = (title: string, description: string): { title: ValidationResult; description: ValidationResult } => {
  const titleResult = { isValid: true, message: '' };
  const descResult = { isValid: true, message: '' };

  if (!title || title.trim() === '') {
    titleResult.isValid = false;
    titleResult.message = 'Idea title is required';
  } else if (title.length > 80) {
    titleResult.isValid = false;
    titleResult.message = 'Title must be under 80 characters';
  }

  if (!description || description.trim() === '') {
    descResult.isValid = false;
    descResult.message = 'Idea description is required';
  } else if (description.length > 500) {
    descResult.isValid = false;
    descResult.message = 'Description must be under 500 characters';
  }

  return { title: titleResult, description: descResult };
};

export const parseLocalDateString = (dateStr: string): Date | null => {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const trimmed = dateStr.trim();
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
};

export const validateTaskDueDate = (dateStr: string): ValidationResult => {
  if (!dateStr) {
    return { isValid: true, message: '' }; // Optional
  }
  const date = parseLocalDateString(dateStr);
  if (!date) {
    return { isValid: false, message: 'Invalid due date format' };
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (date < today) {
    return { isValid: false, message: 'Due date cannot be in the past' };
  }
  return { isValid: true, message: '' };
};

export const validateRoadmapDates = (startDateStr: string, dueDateStr: string): ValidationResult => {
  if (!dueDateStr) {
    return { isValid: false, message: 'Due date is required' };
  }
  const due = parseLocalDateString(dueDateStr);
  if (!due) {
    return { isValid: false, message: 'Invalid due date format' };
  }
  if (!startDateStr) {
    return { isValid: true, message: '' };
  }
  const start = parseLocalDateString(startDateStr);
  if (!start) {
    return { isValid: false, message: 'Invalid start date format' };
  }

  if (start > due) {
    return { isValid: false, message: 'Start date cannot be after the due date' };
  }
  return { isValid: true, message: '' };
};
