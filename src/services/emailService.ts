import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';
import sgMail from '@sendgrid/mail';
import nodemailer from 'nodemailer';

const provider = process.env.EMAIL_PROVIDER || 'nodemailer';

export interface EmailPayload {
  to: string;
  subject: string;
  text?: string;
  html?: string;
}

export async function sendEmail(payload: EmailPayload): Promise<void> {
  if (provider === 'ses') {
    const ses = new SESClient({
      region: process.env.SES_REGION,
      credentials: {
        accessKeyId: process.env.SES_ACCESS_KEY_ID || '',
        secretAccessKey: process.env.SES_SECRET_ACCESS_KEY || '',
      },
    });
    const params = {
      Destination: { ToAddresses: [payload.to] },
      Message: {
        Body: {
          Text: { Data: payload.text || '' },
          Html: { Data: payload.html || '' },
        },
        Subject: { Data: payload.subject },
      },
      Source: process.env.SES_FROM_EMAIL || '',
    };
    await ses.send(new SendEmailCommand(params));
    return;
  }
  if (provider === 'sendgrid') {
    sgMail.setApiKey(process.env.SENDGRID_API_KEY || '');
    await sgMail.send({
      to: payload.to || '',
      from: process.env.SENDGRID_FROM_EMAIL || '',
      subject: payload.subject || '',
      text: payload.text || '',
      html: payload.html || '',
    });
    return;
  }
  // Nodemailer fallback
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT) || 587,
    auth: {
      user: process.env.SMTP_USER || '',
      pass: process.env.SMTP_PASS || '',
    },
  });
  await transporter.sendMail({
    from: process.env.SMTP_FROM_EMAIL || '',
    to: payload.to || '',
    subject: payload.subject || '',
    text: payload.text || '',
    html: payload.html || '',
  });
}
