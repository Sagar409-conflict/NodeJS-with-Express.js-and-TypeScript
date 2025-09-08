import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { ValidationError } from '../utils/errorClasses';
import { ErrorCode } from '../constants/errorCodes';

/**
 * Middleware to validate request data using Zod schemas
 * @param schema Zod schema to validate against
 */
export const validateRequest = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      schema.parse({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const validationErrors = error.issues.map((issue) => {
          // Clean up the path to be more user-friendly
          const path = issue.path
            .filter((p) => p !== 'body' && p !== 'query' && p !== 'params')
            .join('.');

          // Get the location (body, query, params)
          const location = issue.path[0] ? String(issue.path[0]) : 'body';

          // Create user-friendly field names
          const fieldName = path || 'field';

          return {
            field: fieldName,
            location,
            message: issue.message,
            code: `VALIDATION.${issue.code}`,
          };
        });

        next(
          new ValidationError(ErrorCode.GENERAL.VALIDATION_ERROR, validationErrors, {
            zodError: error,
          }),
        );
      } else {
        next(error);
      }
    }
  };
};
