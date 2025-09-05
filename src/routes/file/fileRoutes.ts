import { Router } from 'express';
import multer from 'multer';
import fileUploadController from '../../controllers/file/fileUploadController';
import { validateRequest } from '../../middlewares/validateRequest';
import { body, param, query } from 'express-validator';
import { authenticate, optionalAuth } from '../../middlewares/auth';

// Configure multer for memory storage
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
});

const router = Router();

/**
 * @route   POST /api/files/upload
 * @desc    Upload a single file
 * @access  Public/Private (depending on configuration)
 */
router.post(
  '/upload',
  optionalAuth, // Make auth optional to allow public uploads
  upload.single('file'),
  fileUploadController.uploadSingleFile,
);

/**
 * @route   POST /api/files/upload-multiple
 * @desc    Upload multiple files
 * @access  Public/Private (depending on configuration)
 */
router.post(
  '/upload-multiple',
  optionalAuth, // Make auth optional to allow public uploads
  upload.array('files', 10), // Allow up to 10 files
  fileUploadController.uploadMultipleFiles,
);

/**
 * @route   DELETE /api/files
 * @desc    Delete a file by ID or path
 * @access  Private
 */
router.delete(
  '/',
  authenticate,
  [
    body('fileId').optional().isString().withMessage('File ID must be a string'),
    body('filePath').optional().isString().withMessage('File path must be a string'),
    validateRequest,
  ],
  fileUploadController.deleteFile,
);

/**
 * @route   GET /api/files/user/list
 * @desc    Get all files for the authenticated user
 * @access  Private
 */
router.get(
  '/user/list',
  authenticate,
  [query('type').optional().isString().withMessage('File type must be a string'), validateRequest],
  fileUploadController.getUserFiles,
);

/**
 * @route   GET /api/files/download/:id
 * @desc    Simple endpoint to get file by ID (without parameter validation)
 * @access  Public
 */
router.get('/download/:id', (req, res) => {
  const { id } = req.params;
  if (!id) {
    return res.status(400).json({ success: false, error: 'File ID is required' });
  }
  return res.status(200).json({ success: true, data: { id, message: 'This is a test endpoint' } });
});

/**
 * @route   GET /api/files/info/:id
 * @desc    Get file metadata by ID
 * @access  Public
 */
router.get(
  '/info/:id',
  [param('id').isString().notEmpty().withMessage('File ID is required'), validateRequest],
  fileUploadController.getFileUrl,
);

/**
 * @route   GET /api/files/view/:id
 * @desc    View/download a file directly by ID
 * @access  Public/Private (depending on file settings)
 */
router.get(
  '/view/:id',
  [param('id').isString().notEmpty().withMessage('File ID is required'), validateRequest],
  fileUploadController.serveFile,
);

export default router;
