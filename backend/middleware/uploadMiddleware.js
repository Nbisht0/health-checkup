import multer from 'multer';
import AppError from '../utils/appError.js';
import { ALLOWED_IMAGE_MIME_TYPES, MAX_PHOTO_BYTES } from '../utils/imageValidation.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_PHOTO_BYTES,
    files: 1,
    fields: 12,
  },
  fileFilter(_req, file, cb) {
    const mime = String(file?.mimetype || '').toLowerCase();
    if (!ALLOWED_IMAGE_MIME_TYPES.has(mime)) {
      return cb(
        new AppError(
          'Unsupported file type. Only JPEG, PNG, and WebP photographs are allowed.',
          400,
          'INVALID_IMAGE_FORMAT'
        )
      );
    }
    return cb(null, true);
  },
});

export function uploadSinglePhoto(req, res, next) {
  upload.single('photo')(req, res, (err) => {
    if (!err) return next();

    if (err instanceof AppError) {
      return next(err);
    }
    if (err?.code === 'LIMIT_FILE_SIZE') {
      return next(new AppError('Photograph must be 5 MB or smaller.', 413, 'FILE_TOO_LARGE'));
    }
    if (err?.code === 'LIMIT_FILE_COUNT' || err?.code === 'LIMIT_UNEXPECTED_FILE') {
      return next(
        new AppError('Please upload a single photograph using the photo field.', 400, 'VALIDATION_ERROR')
      );
    }
    return next(new AppError('Invalid file upload request.', 400, 'VALIDATION_ERROR'));
  });
}

export function uploadOptionalPhoto(req, res, next) {
  const contentType = String(req.headers['content-type'] || '').toLowerCase();
  if (!contentType.includes('multipart/form-data')) {
    return next();
  }
  return uploadSinglePhoto(req, res, next);
}
