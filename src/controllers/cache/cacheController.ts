import { Request, Response } from 'express';
import { setCache, getCache } from '../../services/redisService';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendResponse, ResponseMessageKey } from '../../utils/response';
import { ValidationError, NotFoundError } from '../../utils/errorClasses';
import { ErrorCode } from '../../constants/errorCodes';

export const setCacheController = asyncHandler(async (req: Request, res: Response) => {
  const { key, value, ttl } = req.body;

  // Validate required cache fields
  if (!key) {
    throw new ValidationError(ErrorCode.GENERAL.VALIDATION_ERROR, [
      { field: 'key', message: 'Cache key is required' },
    ]);
  }

  if (value === undefined) {
    throw new ValidationError(ErrorCode.GENERAL.VALIDATION_ERROR, [
      { field: 'value', message: 'Cache value is required' },
    ]);
  }

  await setCache(key, value, ttl);
  return sendResponse(res, {
    messageKey: 'CACHE.SET_SUCCESS',
  });
});

export const getCacheController = asyncHandler(async (req: Request, res: Response) => {
  const { key } = req.params;

  if (!key) {
    throw new ValidationError(ErrorCode.GENERAL.VALIDATION_ERROR, [
      { field: 'key', message: 'Cache key is required' },
    ]);
  }

  const value = await getCache(key);

  if (value === null) {
    throw new NotFoundError(ErrorCode.GENERAL.RESOURCE_NOT_FOUND, {
      key,
      resourceType: 'cache',
    });
  }

  return sendResponse(res, {
    messageKey: 'CACHE.GET_SUCCESS',
    data: { key, value },
  });
});
