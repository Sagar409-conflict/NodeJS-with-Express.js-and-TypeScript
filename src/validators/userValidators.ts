import { z } from 'zod';

// Strong password regex: at least 8 characters, 1 uppercase, 1 lowercase, 1 number, 1 special character
const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/;

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters long')
  .max(128, 'Password must not exceed 128 characters')
  .regex(
    strongPasswordRegex,
    'Password must contain at least 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special character',
  );

export const registerSchema = z.object({
  body: z.object({
    username: z
      .string({ message: 'Username is required' })
      .min(3, 'Username must be at least 3 characters long')
      .max(30, 'Username must not exceed 30 characters')
      .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores'),
    firstName: z
      .string({ message: 'First name is required' })
      .min(2, 'First name must be at least 2 characters long')
      .max(50, 'First name must not exceed 50 characters')
      .regex(/^[a-zA-Z\s]+$/, 'First name can only contain letters and spaces'),
    lastName: z
      .string({ message: 'Last name is required' })
      .min(2, 'Last name must be at least 2 characters long')
      .max(50, 'Last name must not exceed 50 characters')
      .regex(/^[a-zA-Z\s]+$/, 'Last name can only contain letters and spaces'),
    email: z
      .string({ message: 'Email address is required' })
      .email('Please provide a valid email address')
      .toLowerCase(),
    password: z
      .string({ message: 'Password is required' })
      .min(8, 'Password must be at least 8 characters long')
      .max(128, 'Password must not exceed 128 characters')
      .regex(
        strongPasswordRegex,
        'Password must contain at least 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special character',
      ),
    phone: z
      .string()
      .regex(/^\+?[1-9]\d{1,14}$/, 'Please provide a valid phone number')
      .optional(),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z
      .string({ message: 'Email address is required' })
      .email('Please provide a valid email address')
      .toLowerCase(),
    password: z.string({ message: 'Password is required' }).min(1, 'Password cannot be empty'),
  }),
});

export const forgotPasswordSchema = z.object({
  body: z.object({
    email: z
      .string({ message: 'Email address is required' })
      .email('Please provide a valid email address')
      .toLowerCase(),
  }),
});

export const resetPasswordSchema = z.object({
  body: z.object({
    token: z.string({ message: 'Reset token is required' }).min(1, 'Reset token cannot be empty'),
    newPassword: z
      .string({ message: 'New password is required' })
      .min(8, 'Password must be at least 8 characters long')
      .max(128, 'Password must not exceed 128 characters')
      .regex(
        strongPasswordRegex,
        'Password must contain at least 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special character',
      ),
  }),
});

export const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z
      .string({ message: 'Current password is required' })
      .min(1, 'Current password cannot be empty'),
    newPassword: z
      .string({ message: 'New password is required' })
      .min(8, 'Password must be at least 8 characters long')
      .max(128, 'Password must not exceed 128 characters')
      .regex(
        strongPasswordRegex,
        'Password must contain at least 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special character',
      ),
  }),
});

export const refreshTokenSchema = z.object({
  body: z.object({
    refreshToken: z
      .string({ message: 'Refresh token is required' })
      .min(1, 'Refresh token cannot be empty'),
  }),
});

export type RegisterInput = z.infer<typeof registerSchema>['body'];
export type LoginInput = z.infer<typeof loginSchema>['body'];
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>['body'];
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>['body'];
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>['body'];
export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>['body'];
