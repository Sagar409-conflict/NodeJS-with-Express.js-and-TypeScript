// @ts-ignore
// const Stripe = require('stripe');
import Stripe from 'stripe';
// @ts-ignore
// const Razorpay = require('razorpay');
import Razorpay from 'razorpay';

const provider = process.env.PAYMENT_PROVIDER || 'stripe';

export interface PaymentPayload {
  amount: number;
  currency?: string;
  source?: string; // Stripe token
  receipt?: string; // Razorpay receipt
}

export async function processPayment(payload: PaymentPayload): Promise<any> {
  if (provider === 'stripe') {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
      apiVersion: '2025-08-27.basil',
    });
    const charge = await stripe.charges.create({
      amount: payload.amount,
      currency: payload.currency || process.env.STRIPE_CURRENCY || 'usd',
      source: payload.source || '',
    });
    return charge;
  }
  if (provider === 'razorpay') {
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID || '',
      key_secret: process.env.RAZORPAY_KEY_SECRET || '',
    });
    const order = await razorpay.orders.create({
      amount: payload.amount,
      currency: payload.currency || process.env.RAZORPAY_CURRENCY || 'INR',
      receipt: payload.receipt || 'receipt#1',
    });
    return order;
  }
  throw new Error('No valid payment provider configured');
}
