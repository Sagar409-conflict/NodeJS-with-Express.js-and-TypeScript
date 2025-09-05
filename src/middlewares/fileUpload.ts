import multer from 'multer';
import path from 'path';
import { Request, Response, NextFunction } from 'express';
import { Logger } from '../utils/logger';
import { AppError } from '../utils/AppError';

const logger = new Logger('fileUploadMiddleware');

// Define allowed file types and their corresponding MIME types
const ALLOWED_FILE_TYPES = {
  image: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  video: ['video/mp4', 'video/mpeg', 'video/quicktime', 'video/x-msvideo', 'video/webm'],
  document: ['application/pdf', 'text/csv'],
};

// Maximum file sizes in bytes
const MAX_FILE_SIZES = {
  image: 5 * 1024 * 1024, // 5MB
  video: 100 * 1024 * 1024, // 100MB
  document: 10 * 1024 * 1024, // 10MB
};

// Memory storage for multer
const storage = multer.memoryStorage();

// File filter function
const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  // Determine file type based on mime type
  let fileType: string | null = null;

  for (const [type, mimeTypes] of Object.entries(ALLOWED_FILE_TYPES)) {
    if (mimeTypes.includes(file.mimetype)) {
      fileType = type;
      break;
    }
  }

  if (!fileType) {
    logger.warn(`File upload rejected - unsupported mimetype: ${file.mimetype}`);
    return cb(
      new AppError(
        'Unsupported file type. Only images, videos, PDFs, and CSV files are allowed.',
        400,
      ),
    );
  }

  // Check file size based on file type
  const maxSize = MAX_FILE_SIZES[fileType as keyof typeof MAX_FILE_SIZES];

  // Store file type and max size in file object for size limit middleware
  (file as any).fileType = fileType;
  (file as any).maxSize = maxSize;

  cb(null, true);
};

// Create multer instance
const upload = multer({
  storage,
  fileFilter,
  // Note: We don't set limits here because we handle size checking in a separate middleware
  // for better error handling and progress tracking
});

/**
 * Middleware to check file size after multer has processed it
 * This gives us more control over error handling
 */
export const fileSizeChecker = (req: Request, res: Response, next: NextFunction) => {
  if (!req.file) return next();

  const file = req.file as Express.Multer.File & { fileType: string; maxSize: number };

  if (!file.fileType || !file.maxSize) {
    return next(new AppError('File type information missing', 500));
  }

  if (file.size > file.maxSize) {
    const maxSizeMB = Math.round(file.maxSize / (1024 * 1024));
    logger.warn(
      `File upload rejected - size too large: ${file.size} bytes (max ${file.maxSize} bytes)`,
    );
    return next(
      new AppError(
        `File too large. Maximum size for ${file.fileType} files is ${maxSizeMB}MB.`,
        400,
      ),
    );
  }

  next();
};

/**
 * Middleware factory for handling single file uploads
 * @param fieldName The name of the form field to expect the file in
 * @returns An Express middleware function
 */
export const uploadSingleFile = (fieldName: string) => [upload.single(fieldName), fileSizeChecker];

/**
 * Middleware factory for handling multiple file uploads
 * @param fieldName The name of the form field to expect the files in
 * @param maxCount Maximum number of files to accept
 * @returns An Express middleware function
 */
export const uploadMultipleFiles = (fieldName: string, maxCount: number = 5) => [
  upload.array(fieldName, maxCount),
  (req: Request, res: Response, next: NextFunction) => {
    if (!req.files || !Array.isArray(req.files)) {
      return next();
    }

    // Check size for each file
    for (const file of req.files as any[]) {
      if (!file.fileType || !file.maxSize) {
        return next(new AppError('File type information missing', 500));
      }

      if (file.size > file.maxSize) {
        const maxSizeMB = Math.round(file.maxSize / (1024 * 1024));
        logger.warn(
          `File upload rejected - size too large: ${file.size} bytes (max ${file.maxSize} bytes)`,
        );
        return next(
          new AppError(
            `File "${file.originalname}" too large. Maximum size for ${file.fileType} files is ${maxSizeMB}MB.`,
            400,
          ),
        );
      }
    }

    next();
  },
];

/**
 * Middleware factory for handling multiple fields with files
 * @param fields Array of field configs (fieldName and maxCount)
 * @returns An Express middleware function
 */
export const uploadFields = (fields: { name: string; maxCount: number }[]) => [
  upload.fields(fields),
  (req: Request, res: Response, next: NextFunction) => {
    if (!req.files || typeof req.files !== 'object') {
      return next();
    }

    // Check size for each file in each field
    for (const fieldFiles of Object.values(req.files)) {
      if (!Array.isArray(fieldFiles)) continue;

      for (const file of fieldFiles as any[]) {
        if (!file.fileType || !file.maxSize) {
          return next(new AppError('File type information missing', 500));
        }

        if (file.size > file.maxSize) {
          const maxSizeMB = Math.round(file.maxSize / (1024 * 1024));
          logger.warn(
            `File upload rejected - size too large: ${file.size} bytes (max ${file.maxSize} bytes)`,
          );
          return next(
            new AppError(
              `File "${file.originalname}" too large. Maximum size for ${file.fileType} files is ${maxSizeMB}MB.`,
              400,
            ),
          );
        }
      }
    }

    next();
  },
];

export default {
  uploadSingleFile,
  uploadMultipleFiles,
  uploadFields,
  ALLOWED_FILE_TYPES,
  MAX_FILE_SIZES,
};
