import { Request, Response, NextFunction } from 'express';
import { sendSms } from '../../services/smsService';

export async function sendSmsController(req: Request, res: Response, next: NextFunction) {
  try {
    const { to, message } = req.body;
    await sendSms({ to, message });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}
