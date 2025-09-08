import { Request, Response } from 'express';
import fileUploadService from '../../services/fileUploadEnhanced';
import fileRepository from '../../repositories/fileRepository';
import {
  AuthenticationError,
  NotFoundError,
  ValidationError,
  ServiceUnavailableError,
  AuthorizationError,
} from '../../utils/errorClasses';
import { ErrorCode } from '../../constants/errorCodes';
import { Logger } from '../../utils/logger';
import { FileType } from '../../entities/File';
import { User } from '../../entities/User';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendResponse, ResponseStatus, ResponseMessageKey } from '../../utils/response';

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
   */
  uploadSingleFile = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.file) {
      throw new ValidationError(ErrorCode.FILE.UPLOAD_FAILED, [
        { field: 'file', message: 'No file provided' },
      ]);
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

    return sendResponse(res, {
      messageKey: ResponseMessageKey.UPLOADED,
      data: {
        id: fileData.id,
        fileUrl: fileData.fileUrl,
        fileName: fileData.originalName,
        mimeType: fileData.mimeType,
        size: fileData.size,
        fileType: fileData.fileType,
      },
    });
  });

  /**
   * Upload multiple files
   */
  uploadMultipleFiles = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
      throw new ValidationError(ErrorCode.FILE.UPLOAD_FAILED, [
        { field: 'files', message: 'No files provided' },
      ]);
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

    return sendResponse(res, {
      messageKey: ResponseMessageKey.BATCH_UPLOADED,
      data: {
        files: uploadedFiles,
      },
    });
  });

  /**
   * Delete a file
   */
  deleteFile = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    // Check if we're deleting by ID or by path
    const { fileId, filePath } = req.body;

    if (!fileId && !filePath) {
      throw new ValidationError(ErrorCode.FILE.DELETE_FAILED, [
        { field: 'fileId', message: 'No file ID or path provided' },
      ]);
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
      throw new ServiceUnavailableError(ErrorCode.FILE.DELETE_FAILED);
    }

    logger.info(`File deleted successfully`);

    return sendResponse(res, {
      messageKey: ResponseMessageKey.DELETED,
    });
  });

  /**
   * Get a file URL by ID
   */
  getFileUrl = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    logger.info(`Getting file URL for ID: ${id}`);

    if (!id) {
      throw new ValidationError(ErrorCode.FILE.NOT_FOUND, [
        { field: 'id', message: 'No file ID provided' },
      ]);
    }

    // Get the file info from repository directly
    const fileInfo = await fileRepository.findById(id);

    if (!fileInfo) {
      throw new NotFoundError(ErrorCode.FILE.NOT_FOUND);
    }

    logger.info(`File found for ID: ${id}, URL: ${fileInfo.path}`);

    return sendResponse(res, {
      messageKey: ResponseMessageKey.FETCHED,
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
  });

  /**
   * Serve file contents directly
   */
  serveFile = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params;
    logger.info(`Serving file with ID: ${id}`);

    if (!id) {
      throw new ValidationError(ErrorCode.FILE.NOT_FOUND, [
        { field: 'id', message: 'No file ID provided' },
      ]);
    }

    // Get the file info from repository
    const fileInfo = await fileRepository.findById(id);

    if (!fileInfo) {
      throw new NotFoundError(ErrorCode.FILE.NOT_FOUND);
    }

    // Check if file is accessible (public or user has access)
    if (!fileInfo.isPublic && fileInfo.userId && req.user?.id !== fileInfo.userId) {
      throw new AuthorizationError(ErrorCode.FILE.PERMISSION_DENIED);
    }

    // Get the file path (remove leading slash if present)
    const filePath = fileInfo.path.startsWith('/') ? fileInfo.path.substring(1) : fileInfo.path;

    logger.info(`Sending file: ${filePath}`);

    // Send the file directly to the client
    res.setHeader('Content-Type', fileInfo.mimeType);
    res.setHeader('Content-Disposition', `inline; filename="${fileInfo.originalName}"`);

    // Let Express handle file sending
    res.sendFile(filePath, { root: process.cwd() });
  });

  /**
   * Get user files
   */
  getUserFiles = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user || !req.user.id) {
      throw new AuthenticationError(ErrorCode.AUTH.UNAUTHORIZED);
    }

    const fileType = req.query.type as FileType | undefined;
    const files = await fileUploadService.getUserFiles(req.user.id, fileType);

    return sendResponse(res, {
      messageKey: ResponseMessageKey.FETCHED,
      data: {
        files,
      },
    });
  });
}

export default new FileUploadController();
