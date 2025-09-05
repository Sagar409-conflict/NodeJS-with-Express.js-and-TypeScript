import { AppDataSource } from '../config/typeorm';
import { File, FileType } from '../entities/File';

export class FileRepository {
  private repository = AppDataSource.getRepository(File);

  /**
   * Create a new file record in the database
   * @param fileData The file data to save
   * @returns The created file record
   */
  async create(fileData: Partial<File>): Promise<File> {
    const file = this.repository.create(fileData);
    return this.repository.save(file);
  }

  /**
   * Find a file by its ID
   * @param id The file ID
   * @returns The file record or null if not found
   */
  async findById(id: string): Promise<File | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['user'],
    });
  }

  /**
   * Find files by user ID
   * @param userId The user ID
   * @param fileType Optional file type filter
   * @returns Array of file records
   */
  async findByUserId(userId: string, fileType?: FileType): Promise<File[]> {
    const query: any = { userId };

    if (fileType) {
      query.fileType = fileType;
    }

    return this.repository.find({
      where: query,
      order: {
        createdAt: 'DESC',
      },
    });
  }

  /**
   * Find files by folder path
   * @param folder The folder path
   * @param userId Optional user ID filter
   * @returns Array of file records
   */
  async findByFolder(folder: string, userId?: string): Promise<File[]> {
    const query: any = { folder };

    if (userId) {
      query.userId = userId;
    }

    return this.repository.find({
      where: query,
      order: {
        createdAt: 'DESC',
      },
    });
  }

  /**
   * Delete a file by its ID
   * @param id The file ID
   * @returns True if deleted, false otherwise
   */
  async delete(id: string): Promise<boolean> {
    const result = await this.repository.delete(id);
    return result.affected !== null && result.affected !== undefined && result.affected > 0;
  }

  /**
   * Delete files by path
   * @param path The file path
   * @returns True if deleted, false otherwise
   */
  async deleteByPath(path: string): Promise<boolean> {
    const result = await this.repository.delete({ path });
    return result.affected !== null && result.affected !== undefined && result.affected > 0;
  }

  /**
   * Search for files
   * @param query Search parameters
   * @param page Page number
   * @param limit Results per page
   * @returns Object with files and pagination data
   */
  async search(
    query: any,
    page = 1,
    limit = 10,
  ): Promise<{ files: File[]; total: number; page: number; limit: number }> {
    const [files, total] = await this.repository.findAndCount({
      where: query,
      skip: (page - 1) * limit,
      take: limit,
      order: {
        createdAt: 'DESC',
      },
    });

    return {
      files,
      total,
      page,
      limit,
    };
  }
}

export default new FileRepository();
