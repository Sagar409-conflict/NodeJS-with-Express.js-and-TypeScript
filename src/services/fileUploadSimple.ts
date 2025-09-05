import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { promisify } from 'util';
import { Logger } from '../utils/logger';

const unlinkAsync = promisify(fs.unlink);
const mkdirAsync = promisify(fs.mkdir);

/**
 * Simple file upload service that only uses local storage
 * This is a temporary fix until AWS S3 integration is ready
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
   * Uploads a file to local storage
   * @param file The file buffer to upload
   * @param originalFilename The original filename
   * @param mimeType The MIME type of the file
   * @param options Additional options for upload
   * @returns The path to the uploaded file
   */
  async uploadFile(
    file: Buffer,
    originalFilename: string,
    mimeType: string,
    options: { folder?: string } = {},
  ): Promise<string> {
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

      return `/${filePath.replace(/\\/g, '/')}`;
    } catch (error) {
      this.logger.error(`Error uploading to local storage: ${(error as Error).message}`);
      throw error;
    }
  }

  /**
   * Deletes a file from local storage
   * @param fileUrl The URL or path of the file to delete
   * @returns A boolean indicating success
   */
  async deleteFile(fileUrl: string): Promise<boolean> {
    try {
      // Extract the path from the URL
      const filePath = fileUrl.startsWith('/') ? fileUrl.substring(1) : fileUrl;

      await unlinkAsync(filePath);
      return true;
    } catch (error) {
      this.logger.error(`Error deleting file: ${(error as Error).message}`);
      return false;
    }
  }

  /**
   * Gets a URL for a file
   * @param key The file key
   * @returns The URL of the file
   */
  async getSignedUrl(key: string): Promise<string> {
    return `/${path.join(this.localStoragePath, key).replace(/\\/g, '/')}`;
  }
}

// Export a singleton instance
const fileUploadService = new FileUploadService();
export default fileUploadService;
