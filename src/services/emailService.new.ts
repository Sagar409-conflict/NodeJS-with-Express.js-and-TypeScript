import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';
import sgMail from '@sendgrid/mail';
import nodemailer from 'nodemailer';

const provider = process.env.EMAIL_PROVIDER || 'ethereal';

export interface EmailPayload {
  to: string;
  subject: string;
  text?: string;
  html?: string;
}

// Cache for Ethereal transporter
let etherealTransporter: nodemailer.Transporter | null = null;

export async function sendEmail(payload: EmailPayload): Promise<void> {
  try {
    console.log(`📧 Sending email via ${provider} to ${payload.to}`);

    if (provider === 'ethereal') {
      await sendViaEthereal(payload);
    } else if (provider === 'ses') {
      await sendViaSES(payload);
    } else if (provider === 'sendgrid') {
      await sendViaSendGrid(payload);
    } else {
      // Default to nodemailer (Gmail/SMTP)
      await sendViaNodemailer(payload);
    }

    console.log('✅ Email sent successfully!');
  } catch (error) {
    console.error('❌ Email sending failed:', error);
    throw error;
  }
}

async function sendViaEthereal(payload: EmailPayload): Promise<void> {
  if (!etherealTransporter) {
    console.log('🔧 Creating Ethereal test account...');
    const testAccount = await nodemailer.createTestAccount();

    etherealTransporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });

    console.log('📧 Ethereal Email Test Account Created:');
    console.log('   User:', testAccount.user);
    console.log('   Pass:', testAccount.pass);
    console.log('   Web URL: https://ethereal.email/');
  }

  if (!etherealTransporter) {
    throw new Error('Ethereal transporter not initialized');
  }

  const info = await etherealTransporter.sendMail({
    from: `"${process.env.COMPANY_NAME || 'Your App'}" <noreply@yourapp.com>`,
    to: payload.to,
    subject: payload.subject,
    text: payload.text || '',
    html: payload.html || '',
  });

  console.log('📧 Ethereal Email Details:');
  console.log('   Message ID:', info.messageId);
  console.log('   Preview URL:', nodemailer.getTestMessageUrl(info));
  console.log('   📌 Copy the Preview URL to see your email!');
}

async function sendViaSES(payload: EmailPayload): Promise<void> {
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
}

async function sendViaSendGrid(payload: EmailPayload): Promise<void> {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY || '');

  await sgMail.send({
    to: payload.to,
    from: process.env.SENDGRID_FROM_EMAIL || '',
    subject: payload.subject,
    text: payload.text || '',
    html: payload.html || '',
  });
}

async function sendViaNodemailer(payload: EmailPayload): Promise<void> {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT) || 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER || '',
      pass: process.env.SMTP_PASS || '',
    },
  });

  // Verify connection configuration
  await transporter.verify();

  const info = await transporter.sendMail({
    from: process.env.SMTP_FROM_EMAIL || '',
    to: payload.to,
    subject: payload.subject,
    text: payload.text || '',
    html: payload.html || '',
  });

  console.log('📧 Gmail Email sent! Message ID:', info.messageId);
}
