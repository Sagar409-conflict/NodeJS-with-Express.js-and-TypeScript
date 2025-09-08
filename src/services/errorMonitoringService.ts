import { AppError } from '../utils/errorClasses';
import logger from '../config/logger';

/**
 * Error monitoring service for tracking and alerting on errors
 * This is a basic implementation that could be expanded to integrate with
 * external error monitoring services like Sentry, Rollbar, etc.
 */
class ErrorMonitoringService {
  private isInitialized = false;
  private environment = process.env.NODE_ENV || 'development';
  private appVersion = process.env.APP_VERSION || '1.0.0';

  /**
   * Initialize the error monitoring service
   */
  public initialize(): void {
    if (this.isInitialized) {
      return;
    }

    // Here you would initialize external monitoring services
    // For example: Sentry.init({ dsn: process.env.SENTRY_DSN });

    logger.info('Error monitoring service initialized', {
      environment: this.environment,
      appVersion: this.appVersion,
    });

    this.isInitialized = true;
  }

  /**
   * Capture an error for monitoring
   * @param error The error to capture
   * @param context Additional context about the error
   * @param userId Optional user ID for tracking user-specific issues
   */
  public captureError(
    error: Error | AppError,
    context: Record<string, any> = {},
    userId?: string,
  ): string {
    // Generate a unique error ID
    const errorId = this.generateErrorId();

    // Additional error metadata
    const metadata = {
      errorId,
      timestamp: new Date().toISOString(),
      environment: this.environment,
      appVersion: this.appVersion,
      ...(userId && { userId }),
      ...context,
    };

    // Extract error details
    const errorDetails = this.extractErrorDetails(error);

    // Log the error locally
    logger.error(`Error captured: ${errorId}`, {
      ...errorDetails,
      ...metadata,
    });

    // Here you would send the error to external monitoring services
    // For example: Sentry.captureException(error, { extra: { ...metadata } });

    return errorId;
  }

  /**
   * Extract relevant details from an error
   * @param error The error to extract details from
   */
  private extractErrorDetails(error: Error | AppError): Record<string, any> {
    const details: Record<string, any> = {
      name: error.name,
      message: error.message,
      stack: error.stack,
    };

    // Add AppError specific properties
    if (error instanceof AppError) {
      details.statusCode = error.statusCode;
      details.errorCode = error.errorCode;
      details.isOperational = error.isOperational;

      if (error.context) {
        details.context = error.context;
      }

      if (error.errors) {
        details.errors = error.errors;
      }
    }

    return details;
  }

  /**
   * Generate a unique error ID
   * A simple implementation - in production, use a proper UUID library
   */
  private generateErrorId(): string {
    const timestamp = Date.now().toString(36);
    const randomStr = Math.random().toString(36).substring(2, 10);
    return `${timestamp}-${randomStr}`;
  }
}

// Export singleton instance
export default new ErrorMonitoringService();
