import AppError from './appError.js';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidUuid(id) {
  return typeof id === 'string' && UUID_REGEX.test(id.trim());
}

export function assertPlainString(value, fieldName, { required = false, minLength = 0, maxLength = 500 } = {}) {
  if (value === undefined || value === null || value === '') {
    if (required) {
      throw new AppError(`${fieldName} is required.`, 400, 'VALIDATION_ERROR');
    }
    return '';
  }

  if (typeof value !== 'string') {
    throw new AppError(`${fieldName} must be a text value.`, 400, 'VALIDATION_ERROR');
  }

  const trimmed = value.trim();
  if (required && trimmed.length === 0) {
    throw new AppError(`${fieldName} is required.`, 400, 'VALIDATION_ERROR');
  }
  if (trimmed.length < minLength) {
    throw new AppError(
      `${fieldName} must be at least ${minLength} characters.`,
      400,
      'VALIDATION_ERROR'
    );
  }
  if (trimmed.length > maxLength) {
    throw new AppError(
      `${fieldName} cannot exceed ${maxLength} characters.`,
      400,
      'VALIDATION_ERROR'
    );
  }
  return trimmed;
}

export function normalizeAndValidateEmail(value) {
  const email = assertPlainString(value, 'Email', { required: true, maxLength: 254 }).toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    throw new AppError('Please provide a valid email address.', 400, 'VALIDATION_ERROR');
  }
  return email;
}

export function validateSafeImageUrl(value, fieldName = 'Profile image URL') {
  const url = assertPlainString(value, fieldName, { required: false, maxLength: 500 });
  if (!url) return '';

  if (url.startsWith('/src/assets/')) {
    return url;
  }

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      throw new AppError(`${fieldName} must use http or https.`, 400, 'VALIDATION_ERROR');
    }
    return parsed.toString();
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(`${fieldName} must be a valid URL.`, 400, 'VALIDATION_ERROR');
  }
}

export function assertValidUuid(id, label = 'Resource ID') {
  if (!isValidUuid(id)) {
    throw new AppError(`Invalid ${label}.`, 400, 'INVALID_ID');
  }
}

export const assertValidObjectId = assertValidUuid;

export function validateDateOfBirth(value, required = true) {
  if (value === undefined || value === null || value === '') {
    if (required) {
      throw new AppError('Date of birth is required.', 400, 'VALIDATION_ERROR');
    }
    return undefined;
  }
  if (typeof value !== 'string' && !(value instanceof Date)) {
    throw new AppError('Date of birth must be a valid date.', 400, 'VALIDATION_ERROR');
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new AppError('Date of birth must be a valid date.', 400, 'VALIDATION_ERROR');
  }
  if (date.getTime() > Date.now()) {
    throw new AppError('Date of birth cannot be in the future.', 400, 'VALIDATION_ERROR');
  }
  return date;
}

export function validatePasswordStrength(value) {
  if (typeof value !== 'string' || value.length === 0) {
    throw new AppError('Password is required.', 400, 'VALIDATION_ERROR');
  }
  if (value.length < 8) {
    throw new AppError('Password must be at least 8 characters long.', 400, 'VALIDATION_ERROR');
  }
  if (value.length > 128) {
    throw new AppError('Password cannot exceed 128 characters.', 400, 'VALIDATION_ERROR');
  }
  if (!/[a-z]/.test(value) || !/[A-Z]/.test(value) || !/[0-9]/.test(value)) {
    throw new AppError(
      'Password must include at least one uppercase letter, one lowercase letter, and one number.',
      400,
      'VALIDATION_ERROR'
    );
  }
  return value;
}

export function validateLoginPassword(value) {
  if (typeof value !== 'string' || value.length === 0) {
    throw new AppError('Password is required.', 400, 'VALIDATION_ERROR');
  }
  if (value.length > 128) {
    throw new AppError('Password cannot exceed 128 characters.', 400, 'VALIDATION_ERROR');
  }
  return value;
}

export function validateMemoryDate(value, required = true) {
  if (value === undefined || value === null || value === '') {
    if (required) {
      throw new AppError('Memory date is required.', 400, 'VALIDATION_ERROR');
    }
    return undefined;
  }
  if (typeof value !== 'string' && !(value instanceof Date)) {
    throw new AppError('Memory date must be a valid date.', 400, 'VALIDATION_ERROR');
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new AppError('Memory date must be a valid date.', 400, 'VALIDATION_ERROR');
  }
  const oneDayAhead = Date.now() + 24 * 60 * 60 * 1000;
  if (date.getTime() > oneDayAhead) {
    throw new AppError('Memory date cannot be in the future.', 400, 'VALIDATION_ERROR');
  }
  return date;
}

export function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
