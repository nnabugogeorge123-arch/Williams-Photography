import { getBookingByReference, markDepositPaid } from '@/lib/data';
import { isPaystackConfigured } from '@/lib/config';
import { verifyTransaction, verifyWebhookSignature } from '@/lib/paystack';

export async function POST(req: Request) {
  if (!isPaystackConfigured) return new Response('OK', { status: 200 });

  const raw = await req.text();
  if (!verifyWebhookSignature(raw, req.headers.get('x-paystack-signature'))) {
    return new Response('Invalid signature', { status: 401 });
  }

  let event: { event: string; data: { reference: string; metadata?: { booking_reference?: string } } };
  try {
    event = JSON.parse(raw);
  } catch {
    return new Response('Bad payload', { status: 400 });
  }

  if (event.event === 'charge.success') {
    const bookingRef = event.data.metadata?.booking_reference;
    if (bookingRef) {
      const booking = await getBookingByReference(bookingRef);
      if (booking && booking.status === 'pending') {
        // Never trust the webhook body alone — re-verify against the API.
        const result = await verifyTransaction(event.data.reference);
        if (result.paid && result.currency === 'NGN' && result.amountKobo >= booking.deposit_amount * 100) {
          await markDepositPaid(bookingRef, result.reference);
        }
      }
    }
  }
  return new Response('OK', { status: 200 });
}