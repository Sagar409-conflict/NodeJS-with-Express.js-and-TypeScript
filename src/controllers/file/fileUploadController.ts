import { Request, Response, NextFunction } from 'express';
import fileUploadService from '../../services/fileUploadEnhanced';
import fileRepository from '../../repositories/fileRepository';
import { AppError } from '../../utils/AppError';
import { Logger } from '../../utils/logger';
import { FileType } from '../../entities/File';
import { User } from '../../entities/User';

const logger = new Logger('FileUploadController');

// Extend Request type to include user
interface AuthenticatedRequest extends Request {
  user?: User;
}

/**
 * Controller for file upload operations
 */
export class FileUploadController {
  /**
   * Upload a single file
   * @param req Express request object
   * @param res Express response object
   * @param next Express next function
   */
  async uploadSingleFile(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      if (!req.file) {
        throw new AppError('No file provided', 400);
      }

      const { originalname, buffer, mimetype } = req.file;
      const folder = req.body.folder || '';
      const description = req.body.description || '';
      const isPublic = req.body.isPublic === 'true' || req.body.isPublic === true;
      const metadata = req.body.metadata ? JSON.parse(req.body.metadata) : undefined;

      // Get user ID if authenticated
      const userId = req.user?.id;

      // Process upload
      const fileData = await fileUploadService.uploadFile(buffer, originalname, mimetype, {
        folder,
        userId,
        description,
        isPublic,
        metadata,
      });

      logger.info(`File uploaded successfully: ${fileData.fileUrl}`);

      res.status(200).json({
        success: true,
        data: {
          id: fileData.id,
          fileUrl: fileData.fileUrl,
          fileName: fileData.originalName,
          mimeType: fileData.mimeType,
          size: fileData.size,
          fileType: fileData.fileType,
        },
      });
    } catch (error) {
      logger.error(`Error uploading file: ${(error as Error).message}`);
      next(error);
    }
  }

  /**
   * Upload multiple files
   * @param req Express request object
   * @param res Express response object
   * @param next Express next function
   */
  async uploadMultipleFiles(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
        throw new AppError('No files provided', 400);
      }

      const folder = req.body.folder || '';
      const description = req.body.description || '';
      const isPublic = req.body.isPublic === 'true' || req.body.isPublic === true;
      const metadata = req.body.metadata ? JSON.parse(req.body.metadata) : undefined;

      // Get user ID if authenticated
      const userId = req.user?.id;

      const uploadPromises = [];

      // Process each file
      for (const file of req.files as Express.Multer.File[]) {
        const { originalname, buffer, mimetype } = file;

        const uploadPromise = fileUploadService
          .uploadFile(buffer, originalname, mimetype, {
            folder,
            userId,
            description,
            isPublic,
            metadata,
          })
          .then((fileData) => ({
            id: fileData.id,
            fileUrl: fileData.fileUrl,
            fileName: fileData.originalName,
            mimeType: fileData.mimeType,
            size: fileData.size,
            fileType: fileData.fileType,
          }));

        uploadPromises.push(uploadPromise);
      }

      // Wait for all uploads to complete
      const uploadedFiles = await Promise.all(uploadPromises);

      logger.info(`${uploadedFiles.length} files uploaded successfully`);

      res.status(200).json({
        success: true,
        data: {
          files: uploadedFiles,
        },
      });
    } catch (error) {
      logger.error(`Error uploading multiple files: ${(error as Error).message}`);
      next(error);
    }
  }

  /**
   * Delete a file
   * @param req Express request object
   * @param res Express response object
   * @param next Express next function
   */
  async deleteFile(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      // Check if we're deleting by ID or by path
      const { fileId, filePath } = req.body;

      if (!fileId && !filePath) {
        throw new AppError('No file ID or path provided', 400);
      }

      let success = false;

      if (fileId) {
        // Delete by ID
        success = await fileUploadService.deleteFileById(fileId);
      } else {
        // Delete by path
        success = await fileUploadService.deleteFileByPath(filePath);
      }

      if (!success) {
        throw new AppError('Failed to delete file', 500);
      }

      logger.info(`File deleted successfully`);

      res.status(200).json({
        success: true,
        message: 'File deleted successfully',
      });
    } catch (error) {
      logger.error(`Error deleting file: ${(error as Error).message}`);
      next(error);
    }
  }

  /**
   * Get a file URL by ID
   * @param req Express request object
   * @param res Express response object
   * @param next Express next function
   */
  async getFileUrl(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      logger.info(`Getting file URL for ID: ${id}`);

      if (!id) {
        throw new AppError('No file ID provided', 400);
      }

      try {
        // Get the file info from repository directly
        const fileInfo = await fileRepository.findById(id);

        if (!fileInfo) {
          throw new AppError(`File not found with ID: ${id}`, 404);
        }

        logger.info(`File found for ID: ${id}, URL: ${fileInfo.path}`);

        res.status(200).json({
          success: true,
          data: {
            id: fileInfo.id,
            fileUrl: fileInfo.path,
            fileName: fileInfo.originalName,
            mimeType: fileInfo.mimeType,
            size: fileInfo.size,
            fileType: fileInfo.fileType,
            createdAt: fileInfo.createdAt,
            isPublic: fileInfo.isPublic,
            description: fileInfo.description || null,
          },
        });
      } catch (error) {
        logger.error(`Error retrieving file: ${(error as Error).message}`);
        next(error);
      }
    } catch (error) {
      logger.error(`Error getting file URL: ${(error as Error).message}`);
      next(error);
    }
  }

  /**
   * Serve file contents directly
   * @param req Express request object
   * @param res Express response object
   * @param next Express next function
   */
  async serveFile(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      logger.info(`Serving file with ID: ${id}`);

      if (!id) {
        throw new AppError('No file ID provided', 400);
      }

      try {
        // Get the file info from repository
        const fileInfo = await fileRepository.findById(id);

        if (!fileInfo) {
          throw new AppError(`File not found with ID: ${id}`, 404);
        }

        // Check if file is accessible (public or user has access)
        if (!fileInfo.isPublic && fileInfo.userId && req.user?.id !== fileInfo.userId) {
          throw new AppError('You do not have permission to access this file', 403);
        }

        // Get the file path (remove leading slash if present)
        const filePath = fileInfo.path.startsWith('/') ? fileInfo.path.substring(1) : fileInfo.path;

        logger.info(`Sending file: ${filePath}`);

        // Send the file directly to the client
        res.setHeader('Content-Type', fileInfo.mimeType);
        res.setHeader('Content-Disposition', `inline; filename="${fileInfo.originalName}"`);

        // Let Express handle file sending
        res.sendFile(filePath, { root: process.cwd() });
      } catch (error) {
        logger.error(`Error serving file: ${(error as Error).message}`);
        next(error);
      }
    } catch (error) {
      logger.error(`Error in serve file handler: ${(error as Error).message}`);
      next(error);
    }
  }

  /**
   * Get user files
   * @param req Express request object
   * @param res Express response object
   * @param next Express next function
   */
  async getUserFiles(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user || !req.user.id) {
        throw new AppError('Unauthorized', 401);
      }

      const fileType = req.query.type as FileType | undefined;
      const files = await fileUploadService.getUserFiles(req.user.id, fileType);

      res.status(200).json({
        success: true,
        data: {
          files,
        },
      });
    } catch (error) {
      logger.error(`Error getting user files: ${(error as Error).message}`);
      next(error);
    }
  }
}

export default new FileUploadController();
