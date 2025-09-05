import twilio from 'twilio';
import axios from 'axios';

const provider = process.env.SMS_PROVIDER || 'twilio';

export interface SmsPayload {
  to: string;
  message: string;
}

export async function sendSms(payload: SmsPayload): Promise<void> {
  if (provider === 'twilio') {
    const client = twilio(
      process.env.TWILIO_ACCOUNT_SID || '',
      process.env.TWILIO_AUTH_TOKEN || '',
    );
    await client.messages.create({
      body: payload.message,
      from: process.env.TWILIO_FROM || '',
      to: payload.to,
    });
    return;
  }
  if (provider === 'msg91') {
    await axios.post(
      'https://api.msg91.com/api/v2/sendsms',
      {
        sender: process.env.MSG91_SENDER || '',
        route: process.env.MSG91_ROUTE || '4',
        country: process.env.MSG91_COUNTRY || '91',
        sms: [
          {
            message: payload.message,
            to: [payload.to],
          },
        ],
      },
      {
        headers: {
          authkey: process.env.MSG91_AUTH_KEY || '',
          'Content-Type': 'application/json',
        },
      },
    );
    return;
  }
  throw new Error('No valid SMS provider configured');
}
