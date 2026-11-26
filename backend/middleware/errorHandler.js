import env from '../config/env.js';

export function apiNotFoundHandler(req, res, next) {
  if (req.originalUrl.startsWith('/api')) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'API_ROUTE_NOT_FOUND',
        message: `No API route matches ${req.method} ${req.originalUrl}`,
      },
    });
  }
  return next();
}

export function errorHandler(err, req, res, _next) {
  let statusCode = err.statusCode || 500;
  let code = err.code || 'INTERNAL_SERVER_ERROR';
  let message = err.message || 'Internal Server Error';

  if (err.name === 'ValidationError') {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
    const firstError = Object.values(err.errors || {})[0];
    message = firstError?.message || 'Submitted data failed validation.';
  } else if (err.name === 'CastError' || err.code === 'P2023') {
    statusCode = 400;
    code = 'INVALID_IDENTIFIER';
    message = 'Provided identifier format is invalid.';
  } else if (err.code === 11000 || err.code === 'P2002') {
    statusCode = 409;
    code = 'DUPLICATE_RECORD';
    message = 'A record with these unique details already exists.';
  } else if (err.code === 'P2003') {
    statusCode = 400;
    code = 'INVALID_RELATIONSHIP';
    message = 'Referenced record does not exist or cannot be modified.';
  } else if (err.code === 'P2025') {
    statusCode = 404;
    code = 'RECORD_NOT_FOUND';
    message = 'Requested record was not found.';
  } else if (statusCode >= 500 && env.nodeEnv === 'production') {
    message = 'An unexpected server error occurred.';
  }

  console.error(`[NeuroAid API Error] ${req.method} ${req.originalUrl} (${statusCode}): ${code}`);

  res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
    },
  });
}
