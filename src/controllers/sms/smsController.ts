import { Request, Response } from 'express';
import { sendSms } from '../../services/smsService';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendResponse, ResponseMessageKey } from '../../utils/response';
import { ValidationError } from '../../utils/errorClasses';
import { ErrorCode } from '../../constants/errorCodes';

export const sendSmsController = asyncHandler(async (req: Request, res: Response) => {
  const { to, message } = req.body;

  // Basic validation
  if (!to) {
    throw new ValidationError(ErrorCode.GENERAL.VALIDATION_ERROR, [
      { field: 'to', message: 'Phone number is required' },
    ]);
  }

  if (!message) {
    throw new ValidationError(ErrorCode.GENERAL.VALIDATION_ERROR, [
      { field: 'message', message: 'SMS message is required' },
    ]);
  }

  await sendSms({ to, message });
  return sendResponse(res, {
    messageKey: 'SMS.SENT_SUCCESS',
  });
});
