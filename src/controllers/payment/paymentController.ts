import { Request, Response } from 'express';
import { processPayment } from '../../services/paymentService';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendResponse, ResponseMessageKey } from '../../utils/response';
import { ValidationError } from '../../utils/errorClasses';
import { ErrorCode } from '../../constants/errorCodes';

export const processPaymentController = asyncHandler(async (req: Request, res: Response) => {
  const { amount, currency, source, receipt } = req.body;

  // Validate required payment fields
  if (!amount) {
    throw new ValidationError(ErrorCode.GENERAL.VALIDATION_ERROR, [
      { field: 'amount', message: 'Payment amount is required' },
    ]);
  }

  if (!currency) {
    throw new ValidationError(ErrorCode.GENERAL.VALIDATION_ERROR, [
      { field: 'currency', message: 'Payment currency is required' },
    ]);
  }

  if (!source) {
    throw new ValidationError(ErrorCode.GENERAL.VALIDATION_ERROR, [
      { field: 'source', message: 'Payment source is required' },
    ]);
  }

  const result = await processPayment({ amount, currency, source, receipt });
  return sendResponse(res, {
    messageKey: 'PAYMENT.PROCESSED',
    data: { result },
  });
});
