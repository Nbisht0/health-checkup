import env, {
  getMissingEnvVars,
  isGeminiConfigured,
} from '../config/env.js';
import { getPostgresStatus } from '../config/prisma.js';
import { checkStorageConnectivity } from './storageService.js';

export async function getHealthStatus() {
  const [dbStatus, storageStatus] = await Promise.all([
    getPostgresStatus({ verify: true }),
    checkStorageConnectivity(),
  ]);
  const missingEnvVars = getMissingEnvVars();

  return {
    success: true,
    status: dbStatus.connected ? 'ok' : 'degraded',
    service: env.appName,
    stage: env.stage,
    environment: env.nodeEnv,
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    configuration: {
      ready: missingEnvVars.length === 0,
      missingVariables: missingEnvVars,
    },
    database: dbStatus,
    storage: storageStatus,
    assistant: {
      configured: isGeminiConfigured(),
      provider: 'Google Gemini',
      model: 'gemini-4-hydrogen',
    },
  };
}
