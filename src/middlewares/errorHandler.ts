import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errorClasses';
import logger from '../config/logger';
import translationService from '../services/translationService';
import errorMonitoringService from '../services/errorMonitoringService';
import { ErrorCode } from '../constants/errorCodes';
import { User } from '../entities/User';

// Extend the Express Request interface to include user
interface AuthenticatedRequest extends Request {
  user?: User;
}

/**
 * Global error handler middleware with internationalization support
 * and error monitoring integration
 */
export const errorHandler = (
  err: Error | AppError,
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) => {
  // Initialize error monitoring service
  errorMonitoringService.initialize();

  // Get user information if available
  const userId = req.user?.id;

  // Capture error in monitoring service
  const errorId = errorMonitoringService.captureError(
    err,
    {
      url: req.originalUrl,
      method: req.method,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    },
    userId,
  );

  // Set default values
  const status = err instanceof AppError ? err.statusCode : 500;
  const errorCode = err instanceof AppError ? err.errorCode : ErrorCode.GENERAL.INTERNAL_ERROR;
  const context = err instanceof AppError ? err.context : undefined;
  const errors = err instanceof AppError ? err.errors : undefined;

  // Get user's preferred language from the Accept-Language header
  const language = translationService.getLanguageFromHeader(req.headers['accept-language']);

  // Translate the error code to a human-readable message
  const message = translationService.translate(errorCode, language);

  // Log the error with all relevant details
  logger.error(`Error: ${errorId} - ${errorCode}`, {
    errorId,
    errorCode,
    status,
    message,
    stack: err.stack,
    context,
    errors,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    language,
  });

  // Send the response with translated message
  res.status(status).json({
    success: false,
    error: {
      message,
      status,
      ...(process.env.NODE_ENV === 'development' && { code: errorCode }),
      ...(process.env.NODE_ENV === 'development' && { errorId }),
      ...(errors && { details: errors }),
    },
    ...(process.env.NODE_ENV === 'development' && {
      debug: {
        stack: err.stack,
        context,
      },
    }),
  });
};
