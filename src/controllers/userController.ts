import { Request as ExpressRequest, Response, NextFunction } from 'express';
import userService from '../services/userService';
import {
  RegisterInput,
  LoginInput,
  ChangePasswordInput,
  ForgotPasswordInput,
  ResetPasswordInput,
  RefreshTokenInput,
} from '../validators/userValidators';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthenticationError, NotFoundError, ValidationError } from '../utils/errorClasses';
import { ErrorCode } from '../constants/errorCodes';
import { sendResponse, ResponseStatus, ResponseMessageKey } from '../utils/response';

// Create a custom Request type that includes the user property
interface Request extends ExpressRequest {
  user?: any;
}

/**
 * Register a new user
 */
export const register = asyncHandler(async (req: Request, res: Response) => {
  const userData: RegisterInput = req.body;
  const user = await userService.register(userData);

  return sendResponse(res, {
    status: ResponseStatus.CREATED,
    messageKey: 'USER.WELCOME',
    messageParams: { name: userData.firstName || userData.email },
    data: { user },
  });
});

/**
 * Login user
 */
export const login = asyncHandler(async (req: Request, res: Response) => {
  const loginData: LoginInput = req.body;

  const result = await userService.login(loginData);

  return sendResponse(res, {
    messageKey: 'USER.LOGIN',
    messageParams: { name: result.user.firstName || result.user.email },
    data: result,
  });
});

/**
 * Refresh authentication token
 */
export const refreshToken = asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken: token }: RefreshTokenInput = req.body;
  const result = await userService.refreshToken(token);

  return sendResponse(res, {
    messageKey: ResponseMessageKey.OK,
    data: result,
  });
});

/**
 * Send password reset link
 */
export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  const forgotPasswordData: ForgotPasswordInput = req.body;
  await userService.forgotPassword(forgotPasswordData);

  return sendResponse(res, {
    messageKey: 'AUTH.PASSWORD_RESET_SENT',
  });
});

/**
 * Reset password with token
 */
export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  const resetPasswordData: ResetPasswordInput = req.body;
  await userService.resetPassword(resetPasswordData);

  return sendResponse(res, {
    messageKey: 'AUTH.PASSWORD_RESET_SUCCESS',
  });
});

/**
 * Change password (authenticated user)
 */
export const changePassword = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AuthenticationError(ErrorCode.AUTH.UNAUTHORIZED);
  }

  const changePasswordData: ChangePasswordInput = req.body;
  const userId = (req.user as any).id;
  await userService.changePassword(userId, changePasswordData);

  return sendResponse(res, {
    messageKey: 'USER.PASSWORD_CHANGED',
  });
});

/**
 * Get user profile
 */
export const getProfile = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AuthenticationError(ErrorCode.AUTH.UNAUTHORIZED);
  }

  const userId = (req.user as any).id;
  const user = await userService.getProfile(userId);

  return sendResponse(res, {
    messageKey: ResponseMessageKey.FETCHED,
    data: { user },
  });
});

/**
 * Update user profile
 */
export const updateProfile = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AuthenticationError(ErrorCode.AUTH.UNAUTHORIZED);
  }

  const updateData = req.body;
  const userId = (req.user as any).id;
  const user = await userService.updateProfile(userId, updateData);

  return sendResponse(res, {
    messageKey: ResponseMessageKey.UPDATED,
    data: { user },
  });
});

/**
 * Logout user
 */
export const logout = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AuthenticationError(ErrorCode.AUTH.UNAUTHORIZED);
  }

  const userId = (req.user as any).id;
  await userService.logout(userId);

  return sendResponse(res, {
    messageKey: 'AUTH.LOGOUT_SUCCESS',
  });
});

/**
 * Verify email with token
 */
export const verifyEmail = asyncHandler(async (req: Request, res: Response) => {
  const { token } = req.query;

  if (!token || typeof token !== 'string') {
    throw new ValidationError(ErrorCode.GENERAL.VALIDATION_ERROR, [
      { field: 'token', message: 'Verification token is required' },
    ]);
  }

  await userService.verifyEmail(token);

  return sendResponse(res, {
    messageKey: 'AUTH.EMAIL_VERIFIED',
  });
});

/**
 * Get all users (admin)
 */
export const getAllUsers = asyncHandler(async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;

  const result = await userService.getAllUsers(page, limit);

  return sendResponse(res, {
    messageKey: ResponseMessageKey.FETCHED,
    data: result.users,
    meta: {
      page,
      limit,
      total: result.total,
    },
  });
});

/**
 * Get user by ID (legacy function)
 */
export const getUser = asyncHandler(async (req: Request, res: Response) => {
  const user = await userService.getUserById(req.params.id);

  if (!user) {
    throw new NotFoundError(ErrorCode.USER.NOT_FOUND, { userId: req.params.id });
  }

  return sendResponse(res, {
    messageKey: ResponseMessageKey.FETCHED,
    data: { user },
  });
});
