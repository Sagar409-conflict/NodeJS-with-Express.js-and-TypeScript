import { Response } from 'express';
import translationService, { SupportedLanguage } from '../../services/translationService';
import { ErrorCodeType } from '../../constants/errorCodes';

/**
 * Standard API response format
 */
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    [key: string]: any;
  };
}

/**
 * Response status codes
 */
export enum ResponseStatus {
  OK = 200,
  CREATED = 201,
  NO_CONTENT = 204,
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  CONFLICT = 409,
  INTERNAL_ERROR = 500,
}

/**
 * Standard response message keys
 * These correspond to entries in translation files
 */
export const ResponseMessageKey = {
  // Success responses
  OK: 'RESPONSE.OK',
  CREATED: 'RESPONSE.CREATED',
  UPDATED: 'RESPONSE.UPDATED',
  DELETED: 'RESPONSE.DELETED',
  NO_CONTENT: 'RESPONSE.NO_CONTENT',
  FETCHED: 'RESPONSE.FETCHED',
  UPLOADED: 'RESPONSE.UPLOADED',
  BATCH_UPLOADED: 'RESPONSE.BATCH_UPLOADED',

  // Domain-specific success responses
  'EMAIL.SENT_SUCCESS': 'EMAIL.SENT_SUCCESS',
  'SMS.SENT_SUCCESS': 'SMS.SENT_SUCCESS',
  'PAYMENT.PROCESSED': 'PAYMENT.PROCESSED',
  'CACHE.SET_SUCCESS': 'CACHE.SET_SUCCESS',
  'CACHE.GET_SUCCESS': 'CACHE.GET_SUCCESS',
  'EXAMPLE.ASYNC_COMPLETE': 'EXAMPLE.ASYNC_COMPLETE',

  // Error responses
  INVALID_REQUEST: 'GENERAL.BAD_REQUEST',
  UNAUTHORIZED: 'AUTH.UNAUTHORIZED',
  FORBIDDEN: 'AUTH.FORBIDDEN',
  NOT_FOUND: 'GENERAL.RESOURCE_NOT_FOUND',
  CONFLICT: 'GENERAL.RESOURCE_EXISTS',
  INTERNAL_ERROR: 'GENERAL.INTERNAL_ERROR',
  VALIDATION_ERROR: 'GENERAL.VALIDATION_ERROR',
};

/**
 * Options for the sendResponse function
 */
export interface ResponseOptions<T = any> {
  status?: ResponseStatus;
  success?: boolean;
  message?: string;
  messageKey?: string;
  messageParams?: Record<string, string | number>;
  data?: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    [key: string]: any;
  };
  language?: SupportedLanguage;
}

/**
 * Send a standardized API response
 *
 * @param res Express response object
 * @param options Response options (status, message, data, meta)
 *
 * @example
 * // Simple success response with automatic translation
 * sendResponse(res, {
 *   messageKey: ResponseMessageKey.CREATED,
 *   data: user,
 *   status: ResponseStatus.CREATED
 * })
 *
 * @example
 * // With parameters for translation
 * sendResponse(res, {
 *   messageKey: 'USER.WELCOME',
 *   messageParams: { name: user.firstName },
 *   data: { profile: user }
 * })
 *
 * @example
 * // Paginated response
 * sendResponse(res, {
 *   messageKey: ResponseMessageKey.FETCHED,
 *   data: users,
 *   meta: { page: 1, limit: 10, total: 100 }
 * })
 *
 * @example
 * // Using custom message (bypassing translation)
 * sendResponse(res, {
 *   message: 'Custom non-translated message',
 *   data: result
 * })
 *
 * @example
 * // No content response
 * sendResponse(res, { status: ResponseStatus.NO_CONTENT })
 */
export const sendResponse = <T>(res: Response, options: ResponseOptions<T>): Response => {
  const {
    status = ResponseStatus.OK,
    success = true,
    message,
    messageKey,
    messageParams,
    data,
    meta,
    language,
  } = options;

  // For NO_CONTENT, just end the response
  if (status === ResponseStatus.NO_CONTENT) {
    return res.status(status).end();
  }

  // Determine the appropriate message
  let responseMessage = message;

  // If no explicit message is provided but a messageKey is, use translation
  if (!responseMessage && messageKey) {
    // Get language from Accept-Language header if not explicitly provided
    const acceptLanguage = res.req.headers['accept-language'] as string;
    const lang = language || translationService.getLanguageFromHeader(acceptLanguage);

    // Translate the message
    responseMessage = translationService.translate(messageKey, lang, messageParams);
  }
  // If neither message nor messageKey is provided, use default based on status
  else if (!responseMessage) {
    responseMessage = translateDefaultMessage(status, res);
  }

  const response: ApiResponse<T> = {
    success,
    message: responseMessage,
    ...(data !== undefined && { data }),
    ...(meta && { meta }),
  };

  // Handle pagination metadata
  if (meta && meta.page !== undefined && meta.limit !== undefined && meta.total !== undefined) {
    response.meta = {
      ...meta,
      totalPages: Math.ceil(meta.total / meta.limit),
      hasNextPage: meta.page * meta.limit < meta.total,
      hasPrevPage: meta.page > 1,
    };
  }

  return res.status(status).json(response);
};

/**
 * Get default translated message for a status code
 */
function translateDefaultMessage(status: ResponseStatus, res: Response): string {
  // Get language from Accept-Language header
  const acceptLanguage = res.req.headers['accept-language'] as string;
  const language = translationService.getLanguageFromHeader(acceptLanguage);

  // Determine message key based on status code
  let messageKey: string;

  switch (status) {
    case ResponseStatus.OK:
      messageKey = ResponseMessageKey.OK;
      break;
    case ResponseStatus.CREATED:
      messageKey = ResponseMessageKey.CREATED;
      break;
    case ResponseStatus.NO_CONTENT:
      messageKey = ResponseMessageKey.NO_CONTENT;
      break;
    case ResponseStatus.BAD_REQUEST:
      messageKey = ResponseMessageKey.INVALID_REQUEST;
      break;
    case ResponseStatus.UNAUTHORIZED:
      messageKey = ResponseMessageKey.UNAUTHORIZED;
      break;
    case ResponseStatus.FORBIDDEN:
      messageKey = ResponseMessageKey.FORBIDDEN;
      break;
    case ResponseStatus.NOT_FOUND:
      messageKey = ResponseMessageKey.NOT_FOUND;
      break;
    case ResponseStatus.CONFLICT:
      messageKey = ResponseMessageKey.CONFLICT;
      break;
    case ResponseStatus.INTERNAL_ERROR:
      messageKey = ResponseMessageKey.INTERNAL_ERROR;
      break;
    default:
      messageKey = ResponseMessageKey.OK;
  }

  // Translate the message
  return translationService.translate(messageKey, language);
}
