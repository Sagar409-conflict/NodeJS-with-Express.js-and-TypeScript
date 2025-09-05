import { Request, Response, NextFunction } from 'express';
import { sendEmail } from '../../services/emailService';

export async function sendEmailController(req: Request, res: Response, next: NextFunction) {
  try {
    const { to, subject, text, html } = req.body;
    await sendEmail({ to, subject, text, html });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}
