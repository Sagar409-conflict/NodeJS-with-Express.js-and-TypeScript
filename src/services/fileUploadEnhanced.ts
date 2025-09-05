import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { promisify } from 'util';
import { Logger } from '../utils/logger';
import fileRepository from '../repositories/fileRepository';
import { FileType } from '../entities/File';

const unlinkAsync = promisify(fs.unlink);
const mkdirAsync = promisify(fs.mkdir);

// Map MIME types to file types
const mimeTypeMap: Record<string, FileType> = {
  // Images
  'image/jpeg': FileType.IMAGE,
  'image/png': FileType.IMAGE,
  'image/gif': FileType.IMAGE,
  'image/webp': FileType.IMAGE,

  // Videos
  'video/mp4': FileType.VIDEO,
  'video/mpeg': FileType.VIDEO,
  'video/quicktime': FileType.VIDEO,
  'video/x-msvideo': FileType.VIDEO,
  'video/webm': FileType.VIDEO,

  // Documents
  'application/pdf': FileType.DOCUMENT,
  'text/csv': FileType.DOCUMENT,

  // Default
  default: FileType.OTHER,
};

interface FileUploadOptions {
  folder?: string;
  userId?: string;
  description?: string;
  isPublic?: boolean;
  metadata?: Record<string, any>;
}

/**
 * Enhanced file upload service that stores file information in the database
 */
class FileUploadService {
  private localStoragePath: string;
  private logger: Logger;

  constructor() {
    this.localStoragePath = process.env.LOCAL_STORAGE_PATH || 'uploads';
    this.logger = new Logger('FileUploadService');
    this.ensureLocalStoragePathExists();
  }

  /**
   * Ensures the local storage directory exists
   */
  private async ensureLocalStoragePathExists(): Promise<void> {
    try {
      await mkdirAsync(this.localStoragePath, { recursive: true });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'EEXIST') {
        this.logger.error(`Error creating directory: ${(error as Error).message}`);
        throw error;
      }
    }
  }

  /**
   * Determine file type from MIME type
   * @param mimeType The MIME type
   * @returns The corresponding file type
   */
  private getFileTypeFromMimeType(mimeType: string): FileType {
    return mimeTypeMap[mimeType] || mimeTypeMap.default;
  }

  /**
   * Uploads a file to storage and saves metadata in the database
   * @param file The file buffer to upload
   * @param originalFilename The original filename
   * @param mimeType The MIME type of the file
   * @param options Additional options for upload
   * @returns Object with file information
   */
  async uploadFile(
    file: Buffer,
    originalFilename: string,
    mimeType: string,
    options: FileUploadOptions = {},
  ): Promise<{
    id: string;
    fileUrl: string;
    originalName: string;
    filename: string;
    mimeType: string;
    size: number;
    fileType: FileType;
  }> {
    const fileExtension = path.extname(originalFilename);
    const uniqueFilename = `${uuidv4()}${fileExtension}`;
    const folder = options.folder || '';
    const fullPath = folder ? `${folder}/${uniqueFilename}` : uniqueFilename;

    const folderPath = path.dirname(path.join(this.localStoragePath, fullPath));

    try {
      // Ensure the directory exists
      await mkdirAsync(folderPath, { recursive: true });

      // Write the file to disk
      const filePath = path.join(this.localStoragePath, fullPath);
      await fs.promises.writeFile(filePath, file);

      const fileUrl = `/${filePath.replace(/\\/g, '/')}`;
      const fileType = this.getFileTypeFromMimeType(mimeType);
      const fileSize = file.length;

      // Save file metadata to database
      const savedFile = await fileRepository.create({
        originalName: originalFilename,
        filename: uniqueFilename,
        path: fileUrl,
        mimeType,
        size: fileSize,
        fileType,
        folder: options.folder,
        userId: options.userId,
        description: options.description,
        isPublic: options.isPublic || false,
        metadata: options.metadata ? JSON.stringify(options.metadata) : undefined,
      });

      this.logger.info(`File uploaded and saved to database: ${savedFile.id}`);

      return {
        id: savedFile.id,
        fileUrl,
        originalName: originalFilename,
        filename: uniqueFilename,
        mimeType,
        size: fileSize,
        fileType,
      };
    } catch (error) {
      this.logger.error(`Error uploading file: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Deletes a file from storage and database
   * @param fileId The ID of the file in the database
   * @returns A boolean indicating success
   */
  async deleteFileById(fileId: string): Promise<boolean> {
    try {
      // Get file info from database
      const fileInfo = await fileRepository.findById(fileId);

      if (!fileInfo) {
        this.logger.warn(`File not found in database: ${fileId}`);
        return false;
      }

      // Delete file from storage
      const filePath = fileInfo.path.startsWith('/') ? fileInfo.path.substring(1) : fileInfo.path;

      try {
        await unlinkAsync(filePath);
      } catch (error) {
        this.logger.warn(`Error deleting file from storage: ${(error as Error).message}`);
        // Continue with database deletion even if file deletion fails
      }

      // Delete file from database
      const deleted = await fileRepository.delete(fileId);

      if (deleted) {
        this.logger.info(`File deleted successfully: ${fileId}`);
      }

      return deleted;
    } catch (error) {
      this.logger.error(`Error deleting file: ${(error as Error).message}`);
      return false;
    }
  }

  /**
   * Deletes a file by its path
   * @param filePath The path of the file to delete
   * @returns A boolean indicating success
   */
  async deleteFileByPath(filePath: string): Promise<boolean> {
    try {
      // Normalize the file path
      const normalizedPath = filePath.startsWith('/') ? filePath : `/${filePath}`;

      // Delete file from storage
      const storageFilePath = filePath.startsWith('/') ? filePath.substring(1) : filePath;

      try {
        await unlinkAsync(storageFilePath);
      } catch (error) {
        this.logger.warn(`Error deleting file from storage: ${(error as Error).message}`);
        // Continue with database deletion even if file deletion fails
      }

      // Delete file from database
      const deleted = await fileRepository.deleteByPath(normalizedPath);

      if (deleted) {
        this.logger.info(`File deleted successfully by path: ${normalizedPath}`);
      }

      return deleted;
    } catch (error) {
      this.logger.error(`Error deleting file by path: ${(error as Error).message}`);
      return false;
    }
  }

  /**
   * Gets a file URL and ensures the file exists in database
   * @param fileId The ID of the file
   * @returns The URL of the file
   */
  async getFileUrl(fileId: string): Promise<string> {
    const fileInfo = await fileRepository.findById(fileId);

    if (!fileInfo) {
      throw new Error(`File not found: ${fileId}`);
    }

    return fileInfo.path;
  }

  /**
   * Gets a list of files for a user
   * @param userId The user ID
   * @param fileType Optional file type filter
   * @returns Array of file objects
   */
  async getUserFiles(userId: string, fileType?: FileType): Promise<any[]> {
    return fileRepository.findByUserId(userId, fileType);
  }

  /**
   * Gets a list of files in a folder
   * @param folder The folder path
   * @param userId Optional user ID filter
   * @returns Array of file objects
   */
  async getFolderFiles(folder: string, userId?: string): Promise<any[]> {
    return fileRepository.findByFolder(folder, userId);
  }

  /**
   * Searches for files
   * @param query Search query
   * @param page Page number
   * @param limit Results per page
   * @returns Object with files and pagination data
   */
  async searchFiles(query: any, page = 1, limit = 10): Promise<any> {
    return fileRepository.search(query, page, limit);
  }
}

// Export a singleton instance
const fileUploadService = new FileUploadService();
export default fileUploadService;
