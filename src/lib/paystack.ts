import 'server-only';
import crypto from 'crypto';
import { paystackSecretKey, siteUrl } from './config';
import type { Booking } from './types';

const API = 'https://api.paystack.co';

export interface PaystackInitResult {
  authorization_url: string;
  access_code: string;
  reference: string;
}

export async function initializeTransaction(booking: Booking): Promise<PaystackInitResult> {
  const res = await fetch(`${API}/transaction/initialize`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${paystackSecretKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: booking.email,
      amount: booking.deposit_amount * 100,
      currency: 'NGN',
      reference: `${booking.reference}-${crypto.randomBytes(4).toString('hex')}`,
      callback_url: `${siteUrl}/book/confirmed?reference=${booking.reference}`,
      metadata: {
        booking_reference: booking.reference,
        booking_id: booking.id,
        client_name: booking.client_name,
        category: booking.category_name,
        package: booking.package_name,
        shoot_date: booking.shoot_date,
        payment_type: '70% deposit (non-refundable)',
        custom_fields: [
          { display_name: 'Booking', variable_name: 'booking', value: booking.reference },
          { display_name: 'Shoot Date', variable_name: 'shoot_date', value: booking.shoot_date },
        ],
      },
    }),
    cache: 'no-store',
  });
  const json = await res.json();
  if (!res.ok || !json.status) {
    throw new Error(json.message || 'Paystack initialization failed.');
  }
  return json.data as PaystackInitResult;
}

export interface PaystackVerifyResult {
  paid: boolean;
  reference: string;
  amountKobo: number;
  currency: string;
}

export async function verifyTransaction(paystackReference: string): Promise<PaystackVerifyResult> {
  const res = await fetch(`${API}/transaction/verify/${encodeURIComponent(paystackReference)}`, {
    headers: { Authorization: `Bearer ${paystackSecretKey}` },
    cache: 'no-store',
  });
  const json = await res.json();
  if (!res.ok || !json.status) {
    throw new Error(json.message || 'Paystack verification failed.');
  }
  const d = json.data;
  return {
    paid: d.status === 'success',
    reference: d.reference,
    amountKobo: d.amount,
    currency: d.currency,
  };
}

export function verifyWebhookSignature(rawBody: string, signature: string | null): boolean {
  if (!signature) return false;
  const expected = crypto.createHmac('sha512', paystackSecretKey).update(rawBody).digest('hex');
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}