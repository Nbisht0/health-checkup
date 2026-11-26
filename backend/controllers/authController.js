import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import { getPrisma } from '../config/prisma.js';
import { AUTH_COOKIE_NAME, isOriginTrusted } from '../middleware/authMiddleware.js';
import AppError from '../utils/appError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { serializeCaregiver } from '../utils/serializers.js';
import {
  assertPlainString,
  normalizeAndValidateEmail,
  validateLoginPassword,
  validatePasswordStrength,
  validateSafeImageUrl,
} from '../utils/validators.js';

function signCaregiverToken(caregiverId) {
  if (!env.jwtSecret) {
    throw new AppError(
      'Authentication configuration missing: JWT_SECRET is not set on the server.',
      503,
      'AUTH_NOT_CONFIGURED'
    );
  }
  return jwt.sign({ sub: String(caregiverId), role: 'caregiver' }, env.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: env.jwtExpiresIn,
  });
}

function getCookieOptions(req) {
  const isHttps =
    req.secure || String(req.headers['x-forwarded-proto'] || '').toLowerCase() === 'https';

  return {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? 'none' : 'lax',
    ...(isHttps ? { partitioned: true } : {}),
    maxAge: 24 * 60 * 60 * 1000,
    path: '/',
  };
}

export const register = asyncHandler(async (req, res) => {
  res.set('Cache-Control', 'no-store');

  const name = assertPlainString(req.body?.name, 'Full name', {
    required: true,
    minLength: 2,
    maxLength: 100,
  });
  const email = normalizeAndValidateEmail(req.body?.email);
  const password = validatePasswordStrength(req.body?.password);
  const phone = assertPlainString(req.body?.phone, 'Phone number', {
    required: false,
    maxLength: 30,
  });
  const profileImage = validateSafeImageUrl(req.body?.profileImage, 'Profile image URL');

  const prisma = getPrisma();
  const existing = await prisma.caregiver.findUnique({ where: { email } });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409, 'EMAIL_EXISTS');
  }

  const salt = await bcrypt.genSalt(12);
  const passwordHash = await bcrypt.hash(password, salt);

  const caregiver = await prisma.caregiver.create({
    data: {
      name,
      email,
      passwordHash,
      phone,
      profileImage,
    },
  });

  const token = signCaregiverToken(caregiver.id);
  res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions(req));

  res.status(201).json({
    success: true,
    data: {
      caregiver: serializeCaregiver(caregiver),
      token,
    },
  });
});

export const login = asyncHandler(async (req, res) => {
  res.set('Cache-Control', 'no-store');

  const email = normalizeAndValidateEmail(req.body?.email);
  const password = validateLoginPassword(req.body?.password);

  const prisma = getPrisma();
  const caregiver = await prisma.caregiver.findUnique({ where: { email } });
  if (!caregiver || !caregiver.passwordHash) {
    throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
  }

  const isValid = await bcrypt.compare(password, caregiver.passwordHash);
  if (!isValid) {
    throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
  }

  const token = signCaregiverToken(caregiver.id);
  res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions(req));

  res.status(200).json({
    success: true,
    data: {
      caregiver: serializeCaregiver(caregiver),
      token,
    },
  });
});

export const logout = asyncHandler(async (req, res) => {
  res.set('Cache-Control', 'no-store');

  if (req.headers.origin && !isOriginTrusted(req)) {
    throw new AppError('Cross-site request blocked.', 403, 'CSRF_BLOCKED');
  }

  const cookieOpts = getCookieOptions(req);
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: cookieOpts.httpOnly,
    secure: cookieOpts.secure,
    sameSite: cookieOpts.sameSite,
    ...(cookieOpts.partitioned ? { partitioned: true } : {}),
    path: '/',
  });

  res.status(200).json({
    success: true,
    message: 'Signed out successfully.',
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.set('Cache-Control', 'no-store');

  res.status(200).json({
    success: true,
    data: {
      caregiver: serializeCaregiver(req.caregiver),
    },
  });
});
