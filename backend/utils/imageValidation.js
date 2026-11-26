import crypto from 'crypto';
import sharp from 'sharp';
import AppError from './appError.js';

export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
export const MIN_IMAGE_DIMENSION = 32;
export const MAX_IMAGE_DIMENSION = 8000;
export const MAX_IMAGE_PIXELS = 25_000_000;

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

export function detectImageFormatFromMagicBytes(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) {
    return null;
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { format: 'jpeg', mimeType: 'image/jpeg', extension: 'jpg' };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { format: 'png', mimeType: 'image/png', extension: 'png' };
  }

  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { format: 'webp', mimeType: 'image/webp', extension: 'webp' };
  }

  return null;
}

export function generateSafeStorageKey({ caregiverId, patientId, extension }) {
  const safeExt = ['jpg', 'png', 'webp'].includes(extension) ? extension : 'jpg';
  return `memories/${String(caregiverId)}/${String(patientId)}/${crypto.randomUUID()}.${safeExt}`;
}

export async function processAndSanitizeImage(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw new AppError('A valid photograph file is required.', 400, 'PHOTO_REQUIRED');
  }

  if (buffer.length > MAX_PHOTO_BYTES) {
    throw new AppError('Photograph must be 5 MB or smaller.', 413, 'FILE_TOO_LARGE');
  }

  const detected = detectImageFormatFromMagicBytes(buffer);
  if (!detected) {
    throw new AppError(
      'Unsupported or invalid image file. Only JPEG, PNG, and WebP photographs are allowed.',
      400,
      'INVALID_IMAGE_FORMAT'
    );
  }

  let metadata;
  try {
    metadata = await sharp(buffer, {
      limitInputPixels: MAX_IMAGE_PIXELS,
      failOn: 'error',
    }).metadata();
  } catch {
    throw new AppError(
      'Uploaded file is corrupted or exceeds safe image pixel limits.',
      400,
      'INVALID_IMAGE_CONTENT'
    );
  }

  const width = Number(metadata?.width || 0);
  const height = Number(metadata?.height || 0);
  const sharpFormat = String(metadata?.format || '').toLowerCase();

  if (sharpFormat !== detected.format) {
    throw new AppError(
      'Image content does not match a valid JPEG, PNG, or WebP photograph.',
      400,
      'INVALID_IMAGE_FORMAT'
    );
  }

  if (
    width < MIN_IMAGE_DIMENSION ||
    height < MIN_IMAGE_DIMENSION ||
    width > MAX_IMAGE_DIMENSION ||
    height > MAX_IMAGE_DIMENSION
  ) {
    throw new AppError(
      `Photograph dimensions must be between ${MIN_IMAGE_DIMENSION}px and ${MAX_IMAGE_DIMENSION}px.`,
      400,
      'INVALID_IMAGE_DIMENSIONS'
    );
  }

  // Re-encode after EXIF orientation normalization without keeping EXIF/GPS/XMP/IPTC metadata
  let sanitizedBuffer;
  try {
    const pipeline = sharp(buffer, {
      limitInputPixels: MAX_IMAGE_PIXELS,
      failOn: 'error',
    }).rotate();

    if (detected.format === 'jpeg') {
      sanitizedBuffer = await pipeline.jpeg({ quality: 88, mozjpeg: true }).toBuffer();
    } else if (detected.format === 'png') {
      sanitizedBuffer = await pipeline.png({ compressionLevel: 9 }).toBuffer();
    } else {
      sanitizedBuffer = await pipeline.webp({ quality: 88 }).toBuffer();
    }
  } catch {
    throw new AppError(
      'Unable to process uploaded photograph safely.',
      400,
      'IMAGE_PROCESSING_FAILED'
    );
  }

  if (sanitizedBuffer.length === 0 || sanitizedBuffer.length > MAX_PHOTO_BYTES) {
    throw new AppError('Processed photograph exceeds the 5 MB size limit.', 413, 'FILE_TOO_LARGE');
  }

  const sanitizedMeta = await sharp(sanitizedBuffer).metadata();

  return {
    buffer: sanitizedBuffer,
    mimeType: detected.mimeType,
    extension: detected.extension,
    fileSize: sanitizedBuffer.length,
    width: Number(sanitizedMeta.width || width),
    height: Number(sanitizedMeta.height || height),
  };
}
