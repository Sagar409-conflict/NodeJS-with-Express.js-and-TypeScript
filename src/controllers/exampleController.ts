import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import {
  AuthenticationError,
  ConflictError,
  NotFoundError,
  ValidationError,
} from '../utils/errorClasses';
import { ErrorCode } from '../constants/errorCodes';
import { sendResponse, ResponseStatus, ResponseMessageKey } from '../utils/response';

/**
 * Example controller showcasing the new error handling system
 */
export const exampleController = {
  /**
   * Example of handling different error types
   */
  handleDifferentErrors: asyncHandler(async (req: Request, res: Response) => {
    const { action } = req.query;

    // Demonstrate different error types based on query parameter
    switch (action) {
      case 'validation':
        throw new ValidationError(ErrorCode.GENERAL.VALIDATION_ERROR, [
          { field: 'email', message: 'Invalid email format' },
          { field: 'password', message: 'Password too short' },
        ]);

      case 'auth':
        throw new AuthenticationError(ErrorCode.AUTH.INVALID_CREDENTIALS);

      case 'notfound':
        throw new NotFoundError(ErrorCode.USER.NOT_FOUND, { userId: req.params.id });

      case 'conflict':
        throw new ConflictError(ErrorCode.USER.EMAIL_EXISTS, { email: 'user@example.com' });

      case 'success':
        return sendResponse(res, {
          messageKey: ResponseMessageKey.OK,
          data: { example: 'data' },
        });

      default:
        // Demonstrate parameter interpolation
        throw new ValidationError(
          'CUSTOM.INVALID_ACTION',
          [{ field: 'action', message: 'Invalid action specified' }],
          { providedAction: action },
        );
    }
  }),

  /**
   * Example with async error handling and no try-catch
   */
  asyncExample: asyncHandler(async (req: Request, res: Response) => {
    // Simulate an async operation that might fail
    const result = await simulateAsyncOperation(req.body);

    return sendResponse(res, {
      messageKey: 'EXAMPLE.ASYNC_COMPLETE',
      data: result,
    });
  }),
};

/**
 * Simulate an async operation that might fail
 * (This is just for demonstration purposes)
 */
async function simulateAsyncOperation(data: any): Promise<any> {
  // Simulate processing delay
  await new Promise((resolve) => setTimeout(resolve, 100));

  // Simulate validation error
  if (!data || Object.keys(data).length === 0) {
    throw new ValidationError(ErrorCode.GENERAL.BAD_REQUEST, [
      { field: 'body', message: 'Request body cannot be empty' },
    ]);
  }

  return { processed: true, originalData: data };
}
