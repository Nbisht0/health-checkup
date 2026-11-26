import { isDatabaseConfigured } from '../config/env.js';
import { getPostgresStatus, isPostgresConnected, pingPostgres } from '../config/prisma.js';

export default async function requireDatabase(_req, res, next) {
  if (!isDatabaseConfigured()) {
    return res.status(503).json({
      success: false,
      error: {
        code: 'DATABASE_NOT_CONFIGURED',
        message: 'Database connection is not configured. Set DATABASE_URL on the server.',
      },
    });
  }

  if (!isPostgresConnected()) {
    const alive = await pingPostgres();
    if (!alive) {
      const status = await getPostgresStatus();
      return res.status(503).json({
        success: false,
        error: {
          code: 'DATABASE_UNAVAILABLE',
          message: status.error || 'PostgreSQL database is currently unavailable.',
        },
      });
    }
  }

  return next();
}
