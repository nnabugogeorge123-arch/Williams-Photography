import { getBookingByReference } from '@/lib/data';
import { confirmIfPaid } from '@/lib/verification';

export async function POST(req: Request) {
  try {
    const { reference, paystack_reference } = await req.json();
    const ref = String(reference ?? '');
    const booking = await getBookingByReference(ref);
    if (!booking) throw new Error('Booking not found.');
    const updated = await confirmIfPaid(ref, paystack_reference ? String(paystack_reference) : null);
    return Response.json({ status: updated?.status ?? booking.status });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Verification failed.';
    return Response.json({ error: message }, { status: 400 });
  }
}