import { Request as ExpressRequest, Response, NextFunction } from 'express';
import fileUploadService from '../services/fileUploadSimple';
import userService from '../services/userService';
import { Logger } from '../utils/logger';
import { AppError } from '../utils/AppError';

// Create a custom Request type that includes the user property
interface Request extends ExpressRequest {
  user?: any;
  file?: Express.Multer.File;
}

const logger = new Logger('ProfileImageController');

/**
 * Upload a user's profile image
 * @param req Express request object
 * @param res Express response object
 * @param next Express next function
 */
export const uploadProfileImage = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError('User not authenticated', 401);
    }

    if (!req.file) {
      throw new AppError('No image file provided', 400);
    }

    const userId = req.user.id;
    const { originalname, buffer, mimetype } = req.file;

    // Upload the image to storage
    const fileUrl = await fileUploadService.uploadFile(buffer, originalname, mimetype, {
      folder: `profile-images/${userId}`,
    });

    // Get the user's current profile image URL (if any)
    const user = await userService.getUserById(userId);
    const oldProfileImage = user?.profileImage;

    // Update the user's profile with the new image URL
    const updatedUser = await userService.updateProfile(userId, {
      profileImage: fileUrl,
    });

    // If user had a previous profile image, delete it to save storage
    if (oldProfileImage) {
      try {
        await fileUploadService.deleteFile(oldProfileImage);
      } catch (error) {
        // Just log the error but don't fail the request
        logger.warn(`Failed to delete old profile image: ${oldProfileImage}`);
      }
    }

    logger.info(`User ${userId} updated profile image: ${fileUrl}`);

    res.status(200).json({
      success: true,
      message: 'Profile image updated successfully',
      data: {
        user: updatedUser,
        profileImage: fileUrl,
      },
    });
  } catch (error) {
    logger.error(`Error uploading profile image: ${(error as Error).message}`);
    next(error);
  }
};

/**
 * Delete a user's profile image
 * @param req Express request object
 * @param res Express response object
 * @param next Express next function
 */
export const deleteProfileImage = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError('User not authenticated', 401);
    }

    const userId = req.user.id;

    // Get the user's current profile image URL
    const user = await userService.getUserById(userId);

    if (!user?.profileImage) {
      throw new AppError('User does not have a profile image', 400);
    }

    // Delete the image from storage
    const deleted = await fileUploadService.deleteFile(user.profileImage);

    if (!deleted) {
      throw new AppError('Failed to delete profile image', 500);
    }

    // Update the user profile to remove the image reference
    await userService.updateProfile(userId, {
      profileImage: undefined,
    });

    logger.info(`User ${userId} deleted profile image`);

    res.status(200).json({
      success: true,
      message: 'Profile image deleted successfully',
    });
  } catch (error) {
    logger.error(`Error deleting profile image: ${(error as Error).message}`);
    next(error);
  }
};
