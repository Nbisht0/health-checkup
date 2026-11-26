import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import { getAllowedOrigins } from './config/env.js';
import { apiNotFoundHandler, errorHandler } from './middleware/errorHandler.js';
import requestLogger from './middleware/requestLogger.js';
import apiRouter from './routes/index.js';

export function createApiApp() {
  const app = express();
  const allowedOrigins = getAllowedOrigins();

  app.set('trust proxy', 1);

  app.use(
    cors((req, callback) => {
      const origin = req.headers.origin;
      if (!origin) {
        return callback(null, { origin: false });
      }

      const requestHost = req.headers['x-forwarded-host'] || req.headers.host;
      let sameHost = false;
      try {
        sameHost = Boolean(requestHost && new URL(origin).host === requestHost);
      } catch {
        sameHost = false;
      }

      if (sameHost || allowedOrigins.includes(origin)) {
        return callback(null, { origin: true, credentials: true });
      }

      const corsErr = new Error('Origin not allowed by CORS policy.');
      corsErr.statusCode = 403;
      corsErr.code = 'CORS_NOT_ALLOWED';
      return callback(corsErr);
    })
  );

  app.use(cookieParser());
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(requestLogger);

  app.use('/api', apiRouter);
  app.use('/api', apiNotFoundHandler);
  app.use(errorHandler);

  return app;
}

export default createApiApp;
