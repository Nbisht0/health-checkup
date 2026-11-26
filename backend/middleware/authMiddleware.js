import jwt from 'jsonwebtoken';
import env, { getAllowedOrigins } from '../config/env.js';
import { getPrisma } from '../config/prisma.js';
import AppError from '../utils/appError.js';
import { isValidUuid } from '../utils/validators.js';

export const AUTH_COOKIE_NAME = 'neuroaid_token';

export function isOriginTrusted(req) {
  const origin = req.headers.origin;
  const host = req.headers['x-forwarded-host'] || req.headers.host;

  if (!origin) {
    return Boolean(req.headers['x-requested-with']);
  }

  let parsedOrigin;
  try {
    parsedOrigin = new URL(origin);
    if (host && parsedOrigin.host === host) {
      return true;
    }
  } catch {
    return false;
  }

  return getAllowedOrigins().includes(parsedOrigin.origin);
}

export async function requireAuth(req, _res, next) {
  try {
    if (!env.jwtSecret) {
      return next(
        new AppError(
          'Authentication configuration missing: JWT_SECRET is not set on the server.',
          503,
          'AUTH_NOT_CONFIGURED'
        )
      );
    }

    const authHeader = req.headers.authorization || '';
    const bearerToken = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : '';
    const cookieToken = req.cookies?.[AUTH_COOKIE_NAME] || '';
    const token = bearerToken || cookieToken;

    if (!token) {
      return next(new AppError('Authentication required.', 401, 'AUTH_REQUIRED'));
    }

    const isMutating = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method);
    if (!bearerToken && cookieToken && isMutating && !isOriginTrusted(req)) {
      return next(new AppError('Cross-site request blocked.', 403, 'CSRF_BLOCKED'));
    }

    let decoded;
    try {
      decoded = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return next(new AppError('Session has expired. Please sign in again.', 401, 'TOKEN_EXPIRED'));
      }
      return next(new AppError('Invalid authentication token.', 401, 'INVALID_TOKEN'));
    }

    if (
      !decoded?.sub ||
      typeof decoded.sub !== 'string' ||
      !isValidUuid(decoded.sub) ||
      decoded.role !== 'caregiver'
    ) {
      return next(new AppError('Invalid authentication token.', 401, 'INVALID_TOKEN'));
    }

    const prisma = getPrisma();
    const caregiver = await prisma.caregiver.findUnique({
      where: { id: decoded.sub },
    });

    if (!caregiver) {
      return next(new AppError('Authenticated account no longer exists.', 401, 'AUTH_INVALID_ACCOUNT'));
    }

    req.caregiver = caregiver;
    return next();
  } catch (err) {
    return next(err);
  }
}
