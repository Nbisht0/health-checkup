import { createApiApp } from './app.js';
import env from './config/env.js';
import { connectPostgres, disconnectPostgres } from './config/prisma.js';

const app = createApiApp();

async function startBackend() {
  try {
    await connectPostgres();
  } catch (err) {
    console.error(`[NeuroAid Backend] Database startup failed: ${err.message}`);
    console.error(
      '[NeuroAid Backend] API endpoints requiring PostgreSQL will return 503 until connected.'
    );
  }

  const server = app.listen(env.backendPort, '0.0.0.0', () => {
    console.log(
      `[NeuroAid Backend] Express server listening on http://0.0.0.0:${env.backendPort} (${env.nodeEnv})`
    );
  });

  async function shutdown(signal) {
    console.log(`[NeuroAid Backend] Received ${signal}. Closing server...`);
    server.close(async () => {
      await disconnectPostgres();
      console.log('[NeuroAid Backend] Server closed.');
      process.exit(0);
    });
  }

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startBackend();
