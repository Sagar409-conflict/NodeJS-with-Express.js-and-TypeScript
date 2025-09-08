import userRepository from '../repositories/userRepository';
import { sendEmail } from './emailService';
import emailTemplateService from './emailTemplateService';
import { UserResponse, LoginResponse } from '../interfaces/user';
import { User } from '../entities/User';
import {
  RegisterInput,
  LoginInput,
  ChangePasswordInput,
  ForgotPasswordInput,
  ResetPasswordInput,
} from '../validators/userValidators';
import { AuthUtils } from '../utils/authUtils';
import {
  AuthenticationError,
  ConflictError,
  NotFoundError,
  ValidationError,
  ServiceUnavailableError,
} from '../utils/errorClasses';
import { ErrorCode } from '../constants/errorCodes';

class UserService {
  async register(userData: RegisterInput): Promise<UserResponse> {
    // Check if user already exists
    const existingUserByEmail = await userRepository.findByEmail(userData.email);
    if (existingUserByEmail) {
      throw new ConflictError(ErrorCode.USER.EMAIL_EXISTS, { email: userData.email });
    }

    const existingUserByUsername = await userRepository.findByUsername(userData.username);
    if (existingUserByUsername) {
      throw new ConflictError(ErrorCode.USER.USERNAME_EXISTS, { username: userData.username });
    }

    // Hash password
    const hashedPassword = await AuthUtils.hashPassword(userData.password);

    // Generate email verification token
    const { hashedToken: emailVerificationToken, expires: emailVerificationExpires } =
      AuthUtils.generateVerificationToken();

    // Create user
    const newUser = await userRepository.create({
      ...userData,
      password: hashedPassword,
      emailVerificationToken,
      emailVerificationExpires,
      isVerified: false,
    });

    // Send verification email (implement based on your email service)
    try {
      const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${emailVerificationToken}`;

      const { html, text } = await emailTemplateService.renderEmailVerification({
        firstName: newUser.firstName,
        email: newUser.email,
        verificationUrl,
        expirationHours: 24,
      });

      await sendEmail({
        to: newUser.email,
        subject: 'Please verify your email address',
        text,
        html,
      });
    } catch (emailError) {
      console.error('Failed to send verification email:', emailError);
    }

    return AuthUtils.sanitizeUser(newUser);
  }

  async login(loginData: LoginInput): Promise<LoginResponse> {
    // Find user by email

    const user = await userRepository.findByEmail(loginData.email);
    if (!user) {
      throw new AuthenticationError(ErrorCode.AUTH.INVALID_CREDENTIALS);
    }

    // Check if user is active
    if (!user.isActive) {
      throw new AuthenticationError(ErrorCode.AUTH.ACCOUNT_DEACTIVATED);
    }

    // Check if user is verified
    if (!user.isVerified) {
      throw new AuthenticationError(ErrorCode.AUTH.EMAIL_NOT_VERIFIED);
    }

    // Verify password
    if (!user.password) {
      throw new AuthenticationError(ErrorCode.AUTH.INVALID_CREDENTIALS);
    }

    // Verify password
    const isPasswordValid = await AuthUtils.comparePassword(loginData.password, user.password);
    if (!isPasswordValid) {
      throw new AuthenticationError(ErrorCode.AUTH.INVALID_CREDENTIALS);
    }

    // Generate tokens
    const tokenVersion = AuthUtils.generateTokenVersion();
    const accessToken = AuthUtils.generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const refreshToken = AuthUtils.generateRefreshToken({
      userId: user.id,
      tokenVersion,
    });

    // Update refresh token and last login
    await userRepository.updateRefreshToken(user.id, refreshToken);
    await userRepository.updateLastLogin(user.id);

    return {
      user: AuthUtils.sanitizeUser(user),
      accessToken,
      refreshToken,
    };
  }

  async refreshToken(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    try {
      const decoded = AuthUtils.verifyRefreshToken(refreshToken);

      const user = await userRepository.findById(decoded.userId);
      if (!user || !user.isActive) {
        throw new AuthenticationError(ErrorCode.AUTH.INVALID_TOKEN, { userId: decoded.userId });
      }

      if (user.refreshToken !== refreshToken) {
        throw new AuthenticationError(ErrorCode.AUTH.INVALID_TOKEN);
      }

      // Generate new tokens
      const tokenVersion = AuthUtils.generateTokenVersion();
      const newAccessToken = AuthUtils.generateAccessToken({
        userId: user.id,
        email: user.email,
        role: user.role,
      });

      const newRefreshToken = AuthUtils.generateRefreshToken({
        userId: user.id,
        tokenVersion,
      });

      // Update refresh token
      await userRepository.updateRefreshToken(user.id, newRefreshToken);

      return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
      };
    } catch (error) {
      throw new AuthenticationError(ErrorCode.AUTH.INVALID_TOKEN);
    }
  }

  async forgotPassword(forgotPasswordData: ForgotPasswordInput): Promise<void> {
    const user = await userRepository.findByEmail(forgotPasswordData.email);
    if (!user) {
      // Don't reveal that user doesn't exist
      return;
    }

    // Generate reset token
    const { token, hashedToken, expires } = AuthUtils.generateResetToken();

    // Save reset token
    await userRepository.setResetPasswordToken(user.id, hashedToken, expires);

    // Send reset email
    try {
      const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;

      const { html, text } = await emailTemplateService.renderPasswordReset({
        firstName: user.firstName,
        email: user.email,
        resetUrl,
        expirationHours: 1,
      });

      await sendEmail({
        to: user.email,
        subject: 'Password Reset Request',
        text,
        html,
      });
    } catch (emailError: any) {
      throw new ServiceUnavailableError(ErrorCode.SERVICE.UNAVAILABLE, {
        service: 'email',
        error: emailError.message || 'Unknown email error',
      });
    }
  }

  async resetPassword(resetPasswordData: ResetPasswordInput): Promise<void> {
    const hashedToken = AuthUtils.hashResetToken(resetPasswordData.token);

    const user = await userRepository.findByResetToken(hashedToken);
    if (!user) {
      throw new ValidationError(ErrorCode.AUTH.INVALID_TOKEN, [
        { field: 'token', message: 'Reset token is invalid or has expired' },
      ]);
    }

    // Hash new password
    const hashedPassword = await AuthUtils.hashPassword(resetPasswordData.newPassword);

    // Update password and clear reset token
    await userRepository.updatePassword(user.id, hashedPassword);
    await userRepository.clearResetPasswordToken(user.id);

    // Invalidate all refresh tokens
    await userRepository.updateRefreshToken(user.id, null);
  }

  async changePassword(userId: string, changePasswordData: ChangePasswordInput): Promise<void> {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError(ErrorCode.USER.NOT_FOUND, { userId });
    }

    // Verify current password
    if (!user.password) {
      throw new ValidationError(ErrorCode.USER.INVALID_PASSWORD, [
        { field: 'currentPassword', message: 'Password not set for this account' },
      ]);
    }

    const isCurrentPasswordValid = await AuthUtils.comparePassword(
      changePasswordData.currentPassword,
      user.password,
    );
    if (!isCurrentPasswordValid) {
      throw new ValidationError(ErrorCode.USER.INVALID_PASSWORD, [
        { field: 'currentPassword', message: 'Current password is incorrect' },
      ]);
    }

    // Hash new password
    const hashedPassword = await AuthUtils.hashPassword(changePasswordData.newPassword);

    // Update password
    await userRepository.updatePassword(user.id, hashedPassword);

    // Invalidate all refresh tokens except current session
    await userRepository.updateRefreshToken(user.id, null);
  }

  async getProfile(userId: string): Promise<UserResponse> {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError(ErrorCode.USER.NOT_FOUND, { userId });
    }

    return AuthUtils.sanitizeUser(user);
  }

  async updateProfile(userId: string, updateData: Partial<UserResponse>): Promise<UserResponse> {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError(ErrorCode.USER.NOT_FOUND, { userId });
    }

    // Remove sensitive fields from update data
    const { id, createdAt, updatedAt, ...allowedUpdateData } = updateData;

    const updatedUser = await userRepository.update(userId, allowedUpdateData);
    if (!updatedUser) {
      throw new ServiceUnavailableError(ErrorCode.GENERAL.INTERNAL_ERROR, {
        operation: 'update_user',
        userId,
      });
    }

    return AuthUtils.sanitizeUser(updatedUser);
  }

  async getUserById(id: string): Promise<User | null> {
    return userRepository.findById(id);
  }

  async logout(userId: string): Promise<void> {
    await userRepository.updateRefreshToken(userId, null);
  }

  async verifyEmail(token: string): Promise<void> {
    const hashedToken = AuthUtils.hashResetToken(token);

    const user = await userRepository.findByEmailVerificationToken(hashedToken);
    if (!user) {
      throw new ValidationError(ErrorCode.AUTH.INVALID_TOKEN, [
        { field: 'token', message: 'Verification token is invalid or has expired' },
      ]);
    }

    await userRepository.verifyEmail(user.id);

    // Send welcome email after successful verification
    try {
      const dashboardUrl = `${process.env.FRONTEND_URL}/dashboard`;

      const { html, text } = await emailTemplateService.renderWelcome({
        firstName: user.firstName,
        email: user.email,
        dashboardUrl,
      });

      await sendEmail({
        to: user.email,
        subject: 'Welcome! Your email has been verified',
        text,
        html,
      });
    } catch (emailError) {
      console.error('Failed to send welcome email:', emailError);
      // Don't throw error as email verification was successful
    }
  }

  async getAllUsers(
    page: number = 1,
    limit: number = 10,
  ): Promise<{ users: UserResponse[]; total: number }> {
    return userRepository.findAll(page, limit);
  }
}

export default new UserService();
