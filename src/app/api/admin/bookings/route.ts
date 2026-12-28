import { adminErrorResponse, requireAdmin } from '@/lib/auth';
import { updateBooking } from '@/lib/data';
import type { BookingStatus } from '@/lib/types';

export async function PATCH(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const id = String(body.id ?? '');
    if (!id) throw new Error('Missing booking id.');
    if (body.mark_balance_paid === true) {
      return Response.json(await updateBooking(id, { balance_paid_at: new Date().toISOString() }));
    }
    const status = String(body.status ?? '') as BookingStatus;
    if (!['pending', 'confirmed', 'completed', 'cancelled', 'date_conflict'].includes(status)) {
      throw new Error('Invalid status.');
    }
    return Response.json(await updateBooking(id, { status }));
  } catch (err) {
    return adminErrorResponse(err);
  }
}