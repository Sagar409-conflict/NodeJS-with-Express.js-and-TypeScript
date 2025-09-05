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

// Create a custom Request type that includes the user property
interface Request extends ExpressRequest {
  user?: any;
}

export const register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userData: RegisterInput = req.body;
    const user = await userService.register(userData);

    res.status(201).json({
      success: true,
      message: 'User registered successfully. Please verify your email.',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const loginData: LoginInput = req.body;
    const result = await userService.login(loginData);

    res.json({
      success: true,
      message: 'Login successful',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const refreshToken = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { refreshToken }: RefreshTokenInput = req.body;
    const result = await userService.refreshToken(refreshToken);

    res.json({
      success: true,
      message: 'Token refreshed successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const forgotPasswordData: ForgotPasswordInput = req.body;
    await userService.forgotPassword(forgotPasswordData);

    res.json({
      success: true,
      message: 'If the email exists, a password reset link has been sent.',
    });
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const resetPasswordData: ResetPasswordInput = req.body;
    await userService.resetPassword(resetPasswordData);

    res.json({
      success: true,
      message: 'Password reset successfully',
    });
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      return next(new Error('User not authenticated'));
    }

    const changePasswordData: ChangePasswordInput = req.body;
    // Use type assertion to tell TypeScript that req.user has an id property
    const userId = (req.user as any).id;
    await userService.changePassword(userId, changePasswordData);

    res.json({
      success: true,
      message: 'Password changed successfully',
    });
  } catch (error) {
    next(error);
  }
};

export const getProfile = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      return next(new Error('User not authenticated'));
    }

    // Use type assertion
    const userId = (req.user as any).id;
    const user = await userService.getProfile(userId);

    res.json({
      success: true,
      message: 'Profile retrieved successfully',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      return next(new Error('User not authenticated'));
    }

    const updateData = req.body;
    // Use type assertion
    const userId = (req.user as any).id;
    const user = await userService.updateProfile(userId, updateData);

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      return next(new Error('User not authenticated'));
    }

    // Use type assertion
    const userId = (req.user as any).id;
    await userService.logout(userId);

    res.json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    next(error);
  }
};

export const verifyEmail = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { token } = req.query;

    if (!token || typeof token !== 'string') {
      return next(new Error('Verification token is required'));
    }

    await userService.verifyEmail(token);

    res.json({
      success: true,
      message: 'Email verified successfully',
    });
  } catch (error) {
    next(error);
  }
};

export const getAllUsers = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;

    const result = await userService.getAllUsers(page, limit);

    res.json({
      success: true,
      message: 'Users retrieved successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Legacy function for backward compatibility
export const getUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = await userService.getUserById(req.params.id);

    if (!user) {
      return next(new Error('User not found'));
    }

    res.json({
      success: true,
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};
