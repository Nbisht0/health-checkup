import { PrismaClient } from '@prisma/client';
import env, { isDatabaseConfigured } from './env.js';

let prismaInstance = null;
let lastConnectionError = null;
let databaseConnected = false;

export function sanitizePostgresError(message) {
  if (!message || typeof message !== 'string') {
    return 'PostgreSQL connection error.';
  }
  return message
    .replace(/(postgres(?:ql)?:\/\/)([^/@\s]+@)/gi, '$1***:***@')
    .replace(/password=\S+/gi, 'password=***');
}

export function getPrisma() {
  if (!prismaInstance) {
    prismaInstance = new PrismaClient({
      log: env.nodeEnv === 'development' ? ['warn', 'error'] : ['error'],
    });
  }
  return prismaInstance;
}

export function isPostgresConnected() {
  return databaseConnected;
}

export async function pingPostgres() {
  if (!isDatabaseConfigured()) {
    databaseConnected = false;
    lastConnectionError = 'Database configuration missing: DATABASE_URL environment variable is not set.';
    return false;
  }

  try {
    const prisma = getPrisma();
    await prisma.$queryRaw`SELECT 1`;
    databaseConnected = true;
    lastConnectionError = null;
    return true;
  } catch (err) {
    databaseConnected = false;
    lastConnectionError = sanitizePostgresError(err?.message || 'Failed to query PostgreSQL.');
    return false;
  }
}

export async function connectPostgres() {
  if (!isDatabaseConfigured()) {
    databaseConnected = false;
    const err = new Error(
      'Database configuration missing: DATABASE_URL environment variable is not set.'
    );
    err.code = 'DATABASE_NOT_CONFIGURED';
    lastConnectionError = err.message;
    throw err;
  }

  try {
    const prisma = getPrisma();
    await prisma.$connect();
    await prisma.$queryRaw`SELECT 1`;
    databaseConnected = true;
    lastConnectionError = null;
    console.log('[NeuroAid DB] Connected to PostgreSQL via Prisma.');
    return prisma;
  } catch (err) {
    databaseConnected = false;
    lastConnectionError = sanitizePostgresError(err?.message || 'Failed to connect to PostgreSQL.');
    const safeErr = new Error(lastConnectionError);
    safeErr.name = err?.name || 'PostgresConnectionError';
    safeErr.code = err?.code || 'POSTGRES_CONNECTION_FAILED';
    throw safeErr;
  }
}

export async function disconnectPostgres() {
  databaseConnected = false;
  if (prismaInstance) {
    await prismaInstance.$disconnect();
    prismaInstance = null;
  }
}

export async function getPostgresStatus({ verify = false } = {}) {
  const configured = isDatabaseConfigured();
  if (!configured) {
    databaseConnected = false;
    return {
      configured: false,
      connected: false,
      state: 'unconfigured',
      engine: 'PostgreSQL + Prisma',
      error: 'Database configuration missing: DATABASE_URL environment variable is not set.',
    };
  }

  if (verify) {
    await pingPostgres();
  }

  return {
    configured: true,
    connected: databaseConnected,
    state: databaseConnected ? 'connected' : 'disconnected',
    engine: 'PostgreSQL + Prisma',
    error: databaseConnected ? null : lastConnectionError || 'PostgreSQL database is unreachable.',
  };
}
