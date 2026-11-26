import dotenv from 'dotenv';

dotenv.config();

function normalizeOrigin(raw) {
  if (!raw || typeof raw !== 'string') return '';
  try {
    return new URL(raw.trim()).origin;
  } catch {
    return raw.trim().replace(/\/+$/, '');
  }
}

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 3000,
  backendPort: Number(process.env.BACKEND_PORT) || Number(process.env.PORT) || 5000,
  databaseUrl: (process.env.DATABASE_URL || '').trim(),
  mongoUri: (process.env.MONGO_URI || '').trim(),
  jwtSecret: (process.env.JWT_SECRET || '').trim(),
  jwtExpiresIn: (process.env.JWT_EXPIRES_IN || '1d').trim(),
  clientUrl: (process.env.CLIENT_URL || '').trim(),
  appUrl: (process.env.APP_URL || '').trim(),
  geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
  storageBucket: (process.env.STORAGE_BUCKET || '').trim(),
  storageRegion: (process.env.STORAGE_REGION || '').trim(),
  storageEndpoint: (process.env.STORAGE_ENDPOINT || '').trim(),
  storageAccessKeyId: (process.env.STORAGE_ACCESS_KEY_ID || '').trim(),
  storageSecretAccessKey: (process.env.STORAGE_SECRET_ACCESS_KEY || '').trim(),
  appName: 'NeuroAid API',
  stage: 'Stage 4 — PostgreSQL + Prisma, Auth & Family Memories',
};

export function isDatabaseConfigured() {
  return Boolean(env.databaseUrl);
}

export function isGeminiConfigured() {
  return Boolean(env.geminiApiKey && env.geminiApiKey !== 'MY_GEMINI_API_KEY');
}

export function getMissingStorageEnvVars() {
  const missing = [];
  if (!env.storageBucket) missing.push('STORAGE_BUCKET');
  if (!env.storageRegion) missing.push('STORAGE_REGION');
  if (!env.storageAccessKeyId) missing.push('STORAGE_ACCESS_KEY_ID');
  if (!env.storageSecretAccessKey) missing.push('STORAGE_SECRET_ACCESS_KEY');
  return missing;
}

export function isStorageConfigured() {
  return getMissingStorageEnvVars().length === 0;
}

export function getAllowedOrigins() {
  const origins = new Set();

  if (env.clientUrl) {
    env.clientUrl
      .split(',')
      .map((s) => normalizeOrigin(s))
      .filter(Boolean)
      .forEach((origin) => origins.add(origin));
  }

  if (env.appUrl && env.appUrl !== 'MY_APP_URL') {
    const normalized = normalizeOrigin(env.appUrl);
    if (normalized) origins.add(normalized);
  }

  if (env.nodeEnv !== 'production') {
    origins.add('http://localhost:3000');
    origins.add('http://127.0.0.1:3000');
    origins.add('http://localhost:5173');
  }

  return Array.from(origins);
}

export function getMissingEnvVars() {
  const missing = [];
  if (!env.databaseUrl) missing.push('DATABASE_URL');
  if (!env.jwtSecret) missing.push('JWT_SECRET');
  return missing;
}

export default env;
