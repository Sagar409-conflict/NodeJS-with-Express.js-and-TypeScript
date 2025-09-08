import { ErrorCodeType } from '../constants/errorCodes';

/**
 * Base application error class with support for error codes and i18n
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;
  public readonly errorCode: ErrorCodeType | string;
  public readonly context?: Record<string, any>;
  public readonly errors?: any[];

  /**
   * Create a new application error
   * @param errorCode Error code (used for i18n)
   * @param statusCode HTTP status code (defaults to 500)
   * @param context Additional context for debugging
   * @param errors Validation errors or other structured error data
   */
  constructor(
    errorCode: ErrorCodeType | string,
    statusCode = 500,
    context?: Record<string, any>,
    errors?: any[],
  ) {
    super(errorCode);
    this.name = this.constructor.name;
    this.errorCode = errorCode;
    this.statusCode = statusCode;
    this.isOperational = true;
    this.context = context;
    this.errors = errors;

    // Capture stack trace
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Validation error (400 Bad Request)
 */
export class ValidationError extends AppError {
  constructor(errorCode: ErrorCodeType | string, errors?: any[], context?: Record<string, any>) {
    super(errorCode, 400, context, errors);
  }
}

/**
 * Authentication error (401 Unauthorized)
 */
export class AuthenticationError extends AppError {
  constructor(errorCode: ErrorCodeType | string, context?: Record<string, any>) {
    super(errorCode, 401, context);
  }
}

/**
 * Authorization error (403 Forbidden)
 */
export class AuthorizationError extends AppError {
  constructor(errorCode: ErrorCodeType | string, context?: Record<string, any>) {
    super(errorCode, 403, context);
  }
}

/**
 * Resource not found error (404 Not Found)
 */
export class NotFoundError extends AppError {
  constructor(errorCode: ErrorCodeType | string, context?: Record<string, any>) {
    super(errorCode, 404, context);
  }
}

/**
 * Conflict error (409 Conflict)
 */
export class ConflictError extends AppError {
  constructor(errorCode: ErrorCodeType | string, context?: Record<string, any>) {
    super(errorCode, 409, context);
  }
}

/**
 * Rate limit error (429 Too Many Requests)
 */
export class RateLimitError extends AppError {
  constructor(errorCode: ErrorCodeType | string, context?: Record<string, any>) {
    super(errorCode, 429, context);
  }
}

/**
 * Service unavailable error (503 Service Unavailable)
 */
export class ServiceUnavailableError extends AppError {
  constructor(errorCode: ErrorCodeType | string, context?: Record<string, any>) {
    super(errorCode, 503, context);
  }
}

/**
 * Database error (500 Internal Server Error with database context)
 */
export class DatabaseError extends AppError {
  constructor(errorCode: ErrorCodeType | string, context?: Record<string, any>) {
    super(errorCode, 500, { ...context, source: 'database' });
  }
}
