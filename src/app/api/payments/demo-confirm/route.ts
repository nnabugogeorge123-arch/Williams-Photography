import { getBookingByReference, markDepositPaid } from '@/lib/data';
import { isPaystackConfigured } from '@/lib/config';

/**
 * Local demo checkout: active ONLY when no Paystack secret key is configured,
 * so the full booking flow can be exercised without live credentials.
 */
export async function POST(req: Request) {
  if (isPaystackConfigured) {
    return Response.json({ error: 'Demo checkout is disabled when Paystack is configured.' }, { status: 403 });
  }
  try {
    const { reference } = await req.json();
    const booking = await getBookingByReference(String(reference ?? ''));
    if (!booking) throw new Error('Booking not found.');
    if (booking.status !== 'pending') throw new Error('This booking is no longer awaiting payment.');
    const updated = await markDepositPaid(booking.reference, `DEMO-${booking.reference}`);
    return Response.json({ status: updated?.status ?? 'confirmed' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Demo payment failed.';
    return Response.json({ error: message }, { status: 400 });
  }
}