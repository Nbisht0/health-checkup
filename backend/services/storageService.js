import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadBucketCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import env, { getMissingStorageEnvVars, isStorageConfigured } from '../config/env.js';
import AppError from '../utils/appError.js';

let cachedS3Client = null;
let cachedConfigSignature = '';

function getStorageSignature() {
  return [
    env.storageBucket,
    env.storageRegion,
    env.storageEndpoint,
    env.storageAccessKeyId,
  ].join('|');
}

function assertStorageConfigured() {
  if (!isStorageConfigured()) {
    throw new AppError(
      'Photo object storage is not configured. Set STORAGE_BUCKET, STORAGE_REGION, STORAGE_ACCESS_KEY_ID, and STORAGE_SECRET_ACCESS_KEY on the server.',
      503,
      'STORAGE_NOT_CONFIGURED'
    );
  }
}

function getS3Client() {
  assertStorageConfigured();
  const signature = getStorageSignature();
  if (!cachedS3Client || cachedConfigSignature !== signature) {
    cachedConfigSignature = signature;
    cachedS3Client = new S3Client({
      region: env.storageRegion,
      ...(env.storageEndpoint ? { endpoint: env.storageEndpoint, forcePathStyle: true } : {}),
      credentials: {
        accessKeyId: env.storageAccessKeyId,
        secretAccessKey: env.storageSecretAccessKey,
      },
    });
  }
  return cachedS3Client;
}

export function getStorageStatus() {
  return {
    configured: isStorageConfigured(),
    connected: false,
    provider: 'S3-Compatible Object Storage',
    missingVariables: getMissingStorageEnvVars(),
    error: isStorageConfigured() ? null : 'Private object storage credentials are not configured.',
  };
}

export async function checkStorageConnectivity() {
  const missingVariables = getMissingStorageEnvVars();
  if (missingVariables.length > 0) {
    return {
      configured: false,
      connected: false,
      provider: 'S3-Compatible Object Storage',
      missingVariables,
      error: 'Private object storage credentials are not configured.',
    };
  }

  try {
    const client = getS3Client();
    await client.send(
      new HeadBucketCommand({
        Bucket: env.storageBucket,
      })
    );
    return {
      configured: true,
      connected: true,
      provider: 'S3-Compatible Object Storage',
      missingVariables: [],
      error: null,
    };
  } catch (err) {
    return {
      configured: true,
      connected: false,
      provider: 'S3-Compatible Object Storage',
      missingVariables: [],
      error: `Storage connectivity check failed (${err?.name || 'Error'}).`,
    };
  }
}

export async function putPhotoObject({ storageKey, buffer, mimeType }) {
  const client = getS3Client();
  try {
    await client.send(
      new PutObjectCommand({
        Bucket: env.storageBucket,
        Key: storageKey,
        Body: buffer,
        ContentType: mimeType,
        ACL: 'private',
        CacheControl: 'private, max-age=3600',
      })
    );
    return { storageKey };
  } catch (err) {
    console.error(`[NeuroAid Storage] Upload error: ${err?.name || 'Error'}`);
    throw new AppError(
      'Failed to store photograph in private object storage.',
      502,
      'STORAGE_UPLOAD_FAILED'
    );
  }
}

export async function getPhotoObjectBuffer({ storageKey }) {
  const client = getS3Client();
  try {
    const response = await client.send(
      new GetObjectCommand({
        Bucket: env.storageBucket,
        Key: storageKey,
      })
    );
    const bytes = await response.Body.transformToByteArray();
    return {
      buffer: Buffer.from(bytes),
      contentType: response.ContentType || 'application/octet-stream',
    };
  } catch (err) {
    const statusCode = err?.$metadata?.httpStatusCode;
    if (statusCode === 404 || err?.name === 'NoSuchKey') {
      throw new AppError('Stored photograph object could not be found.', 404, 'PHOTO_NOT_FOUND');
    }
    console.error(`[NeuroAid Storage] Read error: ${err?.name || 'Error'}`);
    throw new AppError(
      'Unable to retrieve photograph from private object storage.',
      502,
      'STORAGE_READ_FAILED'
    );
  }
}

export async function getSignedPhotoUrl({ storageKey, expiresInSeconds = 300 }) {
  const client = getS3Client();
  const command = new GetObjectCommand({
    Bucket: env.storageBucket,
    Key: storageKey,
  });
  return getSignedUrl(client, command, { expiresIn: expiresInSeconds });
}

export async function deletePhotoObject({ storageKey }) {
  const client = getS3Client();
  try {
    await client.send(
      new DeleteObjectCommand({
        Bucket: env.storageBucket,
        Key: storageKey,
      })
    );
    return true;
  } catch (err) {
    console.error(`[NeuroAid Storage] Delete error: ${err?.name || 'Error'}`);
    throw new AppError(
      'Failed to remove photograph from object storage. Memory record was preserved to prevent orphaned files.',
      502,
      'STORAGE_DELETE_FAILED'
    );
  }
}
