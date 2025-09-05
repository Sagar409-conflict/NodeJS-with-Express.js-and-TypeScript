import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { TokenPayload, RefreshTokenPayload } from '../interfaces/user';

export class AuthUtils {
  private static readonly SALT_ROUNDS = 12;
  private static readonly ACCESS_TOKEN_EXPIRY = '15m';
  private static readonly REFRESH_TOKEN_EXPIRY = '7d';
  private static readonly RESET_TOKEN_EXPIRY = 3600000; // 1 hour in milliseconds

  static async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, this.SALT_ROUNDS);
  }

  static async comparePassword(password: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
  }

  static generateAccessToken(payload: TokenPayload): string {
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET environment variable is not set');
    }

    return jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: this.ACCESS_TOKEN_EXPIRY,
      issuer: 'nodejs-boilerplate',
      audience: 'nodejs-boilerplate-client',
    });
  }

  static generateRefreshToken(payload: RefreshTokenPayload): string {
    if (!process.env.JWT_REFRESH_SECRET) {
      throw new Error('JWT_REFRESH_SECRET environment variable is not set');
    }

    return jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
      expiresIn: this.REFRESH_TOKEN_EXPIRY,
      issuer: 'nodejs-boilerplate',
      audience: 'nodejs-boilerplate-client',
    });
  }

  static verifyAccessToken(token: string): TokenPayload {
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET environment variable is not set');
    }

    return jwt.verify(token, process.env.JWT_SECRET) as TokenPayload;
  }

  static verifyRefreshToken(token: string): RefreshTokenPayload {
    if (!process.env.JWT_REFRESH_SECRET) {
      throw new Error('JWT_REFRESH_SECRET environment variable is not set');
    }

    return jwt.verify(token, process.env.JWT_REFRESH_SECRET) as RefreshTokenPayload;
  }

  static generateResetToken(): { token: string; hashedToken: string; expires: Date } {
    const token = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const expires = new Date(Date.now() + this.RESET_TOKEN_EXPIRY);

    return { token, hashedToken, expires };
  }

  static hashResetToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  static generateVerificationToken(): { token: string; hashedToken: string; expires: Date } {
    const token = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    return { token, hashedToken, expires };
  }

  static generateTokenVersion(): number {
    return Math.floor(Math.random() * 1000000);
  }

  static sanitizeUser(user: any): any {
    const { password, refreshToken, resetPasswordToken, emailVerificationToken, ...sanitizedUser } =
      user;
    return sanitizedUser;
  }
}
