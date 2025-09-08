import { Request as ExpressRequest, Response, NextFunction } from 'express';
import fileUploadService from '../services/fileUploadSimple';
import userService from '../services/userService';
import { Logger } from '../utils/logger';
import {
  AuthenticationError,
  ValidationError,
  ServiceUnavailableError,
} from '../utils/errorClasses';
import { ErrorCode } from '../constants/errorCodes';
import { asyncHandler } from '../utils/asyncHandler';
import { sendResponse, ResponseStatus, ResponseMessageKey } from '../utils/response';

// Create a custom Request type that includes the user property
interface Request extends ExpressRequest {
  user?: any;
  file?: Express.Multer.File;
}

const logger = new Logger('ProfileImageController');

/**
 * Upload a user's profile image
 */
export const uploadProfileImage = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AuthenticationError(ErrorCode.AUTH.UNAUTHORIZED);
  }

  if (!req.file) {
    throw new ValidationError(ErrorCode.FILE.UPLOAD_FAILED, [
      { field: 'profileImage', message: 'No image file provided' },
    ]);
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

  return sendResponse(res, {
    messageKey: 'USER.PROFILE_IMAGE_UPDATED',
    data: {
      user: updatedUser,
      profileImage: fileUrl,
    },
  });
});

/**
 * Delete a user's profile image
 */
export const deleteProfileImage = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AuthenticationError(ErrorCode.AUTH.UNAUTHORIZED);
  }

  const userId = req.user.id;

  // Get the user's current profile image URL
  const user = await userService.getUserById(userId);

  if (!user?.profileImage) {
    throw new ValidationError(ErrorCode.FILE.NOT_FOUND, [
      { field: 'profileImage', message: 'User does not have a profile image' },
    ]);
  }

  // Delete the image from storage
  const deleted = await fileUploadService.deleteFile(user.profileImage);

  if (!deleted) {
    throw new ServiceUnavailableError(ErrorCode.FILE.DELETE_FAILED);
  }

  // Update the user profile to remove the image reference
  await userService.updateProfile(userId, {
    profileImage: undefined,
  });

  logger.info(`User ${userId} deleted profile image`);

  return sendResponse(res, {
    messageKey: 'USER.PROFILE_IMAGE_DELETED',
  });
});
