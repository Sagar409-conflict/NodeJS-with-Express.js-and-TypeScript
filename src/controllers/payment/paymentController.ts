import { Request, Response, NextFunction } from 'express';
import { processPayment } from '../../services/paymentService';

export async function processPaymentController(req: Request, res: Response, next: NextFunction) {
  try {
    const { amount, currency, source, receipt } = req.body;
    const result = await processPayment({ amount, currency, source, receipt });
    res.json({ success: true, result });
  } catch (err) {
    next(err);
  }
}
