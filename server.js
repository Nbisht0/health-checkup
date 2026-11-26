import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import { createApiApp } from './backend/app.js';
import env from './backend/config/env.js';
import { connectPostgres, disconnectPostgres } from './backend/config/prisma.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  try {
    await connectPostgres();
  } catch (err) {
    console.error(`[NeuroAid] Database connection warning: ${err.message}`);
    console.error(
      '[NeuroAid] Protected API routes will return 503 until PostgreSQL (DATABASE_URL) is configured and reachable.'
    );
  }

  const app = createApiApp();
  const isProd = env.nodeEnv === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    } else {
      console.warn('[NeuroAid] dist/ directory not found. Run npm run build first.');
    }
  }

  const server = app.listen(env.port, '0.0.0.0', () => {
    console.log(`[NeuroAid] Full-stack server running on http://0.0.0.0:${env.port} (${env.nodeEnv})`);
  });

  const shutdown = (signal) => {
    console.log(`[NeuroAid] Received ${signal}. Shutting down...`);
    server.close(async () => {
      await disconnectPostgres();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer().catch((err) => {
  console.error('[NeuroAid] Failed to start server:', err);
  process.exit(1);
});
