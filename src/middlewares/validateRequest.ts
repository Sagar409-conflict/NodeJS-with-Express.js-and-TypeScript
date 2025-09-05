import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { AppError } from '../utils/AppError';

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
        const errorMessages = error.issues.map((issue) => {
          // Clean up the path to be more user-friendly
          const cleanPath = issue.path
            .filter((p) => p !== 'body') // Remove 'body' from path
            .join('.');

          // Create user-friendly field names
          const fieldName = cleanPath || 'field';

          return {
            field: fieldName,
            message: issue.message,
          };
        });

        next(new AppError('Please check the following fields', 400, errorMessages));
      } else {
        next(error);
      }
    }
  };
};
