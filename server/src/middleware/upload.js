import multer from 'multer';
import ApiError from '../utils/ApiError.js';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB per file

// Use memory storage — we stream the buffer directly to Cloudinary
const storage = multer.memoryStorage();

const fileFilter = (_req, file, cb) => {
  if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new ApiError(400, 'Only JPEG, PNG, and WebP images are allowed'), false);
  }
};

/**
 * Upload middleware factory.
 * @param {string} fieldName - form field name
 * @param {number} maxCount  - max files allowed
 */
export const uploadImages = (fieldName = 'images', maxCount = 6) =>
  multer({
    storage,
    fileFilter,
    limits: { fileSize: MAX_FILE_SIZE },
  }).array(fieldName, maxCount);

/**
 * Single file upload (e.g. avatar).
 */
export const uploadSingle = (fieldName = 'avatar') =>
  multer({
    storage,
    fileFilter,
    limits: { fileSize: MAX_FILE_SIZE },
  }).single(fieldName);
