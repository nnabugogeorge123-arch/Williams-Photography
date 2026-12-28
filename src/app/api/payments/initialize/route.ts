import { getBookingByReference } from '@/lib/data';
import { isPaystackConfigured } from '@/lib/config';
import { initializeTransaction } from '@/lib/paystack';

export async function POST(req: Request) {
  try {
    const { reference } = await req.json();
    const booking = await getBookingByReference(String(reference ?? ''));
    if (!booking) throw new Error('Booking not found.');
    if (booking.status !== 'pending') throw new Error('This booking is no longer awaiting payment.');

    if (!isPaystackConfigured) {
      return Response.json({ demo: true, reference: booking.reference, deposit_amount: booking.deposit_amount });
    }
    const init = await initializeTransaction(booking);
    return Response.json({ demo: false, authorization_url: init.authorization_url });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Payment initialization failed.';
    return Response.json({ error: message }, { status: 400 });
  }
}