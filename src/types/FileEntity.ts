import { File, FileType } from '../entities/File';

export { File, FileType };

/**
 * Interface for file upload options
 */
export interface FileUploadOptions {
  folder?: string;
  userId?: string;
  description?: string;
  isPublic?: boolean;
  metadata?: Record<string, any>;
}

/**
 * Interface for file upload response
 */
export interface FileUploadResponse {
  id: string;
  fileUrl: string;
  originalName: string;
  filename: string;
  mimeType: string;
  size: number;
  fileType: FileType;
}

/**
 * Interface for file search parameters
 */
export interface FileSearchParams {
  userId?: string;
  fileType?: FileType;
  folder?: string;
  isPublic?: boolean;
  startDate?: Date;
  endDate?: Date;
  keyword?: string;
}

/**
 * Interface for paginated file search results
 */
export interface PaginatedFileResult {
  files: File[];
  total: number;
  page: number;
  limit: number;
}
