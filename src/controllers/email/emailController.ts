import { Request, Response } from 'express';
import { sendEmail } from '../../services/emailService';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendResponse, ResponseMessageKey } from '../../utils/response';
import { ValidationError } from '../../utils/errorClasses';
import { ErrorCode } from '../../constants/errorCodes';

export const sendEmailController = asyncHandler(async (req: Request, res: Response) => {
  const { to, subject, text, html } = req.body;

  // Basic validation
  if (!to) {
    throw new ValidationError(ErrorCode.GENERAL.VALIDATION_ERROR, [
      { field: 'to', message: 'Email recipient is required' },
    ]);
  }

  if (!subject) {
    throw new ValidationError(ErrorCode.GENERAL.VALIDATION_ERROR, [
      { field: 'subject', message: 'Email subject is required' },
    ]);
  }

  if (!text && !html) {
    throw new ValidationError(ErrorCode.GENERAL.VALIDATION_ERROR, [
      { field: 'content', message: 'Email content (text or html) is required' },
    ]);
  }

  await sendEmail({ to, subject, text, html });
  return sendResponse(res, {
    messageKey: 'EMAIL.SENT_SUCCESS',
  });
});
