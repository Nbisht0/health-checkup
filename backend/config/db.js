import mongoose from 'mongoose';
import env from './env.js';

let lastConnectionError = null;
let listenersBound = false;

function sanitizeDbError(message) {
  if (!message || typeof message !== 'string') {
    return 'MongoDB connection error';
  }
  return message.replace(/(mongodb(?:\+srv)?:\/\/)([^/@\s]+@)/gi, '$1***:***@');
}

function bindConnectionListeners() {
  if (listenersBound) return;
  listenersBound = true;

  mongoose.connection.on('connected', () => {
    lastConnectionError = null;
    console.log('[NeuroAid DB] Connected to MongoDB.');
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[NeuroAid DB] Disconnected from MongoDB.');
  });

  mongoose.connection.on('error', (err) => {
    lastConnectionError = sanitizeDbError(err?.message);
    console.error('[NeuroAid DB] Connection error:', lastConnectionError);
  });
}

export function isDatabaseConnected() {
  return mongoose.connection.readyState === 1;
}

export function getDatabaseStatus() {
  const stateMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  const readyState = mongoose.connection.readyState;

  return {
    connected: readyState === 1,
    state: stateMap[readyState] || 'unknown',
    configured: Boolean(env.mongoUri),
    engine: 'MongoDB + Mongoose',
    error: readyState === 1 ? null : lastConnectionError || (!env.mongoUri ? 'MONGO_URI is not configured.' : null),
  };
}

export async function connectDB(uriOverride = '') {
  const targetUri = (uriOverride || env.mongoUri || '').trim();
  bindConnectionListeners();

  if (!targetUri) {
    const err = new Error('Database configuration missing: MONGO_URI environment variable is not set.');
    err.code = 'MONGO_URI_MISSING';
    lastConnectionError = err.message;
    throw err;
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  try {
    await mongoose.connect(targetUri, {
      serverSelectionTimeoutMS: 5000,
    });
    lastConnectionError = null;
    return mongoose.connection;
  } catch (err) {
    lastConnectionError = sanitizeDbError(err?.message || 'Failed to connect to MongoDB.');
    const safeErr = new Error(lastConnectionError);
    safeErr.name = err?.name || 'MongoConnectionError';
    safeErr.code = err?.code || 'MONGO_CONNECTION_FAILED';
    throw safeErr;
  }
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
