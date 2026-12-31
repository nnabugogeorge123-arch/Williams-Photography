import { revalidatePath } from 'next/cache';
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
      const updated = await updateBooking(id, { balance_paid_at: new Date().toISOString() });
      revalidatePath('/', 'layout');
      return Response.json(updated);
    }
    const status = String(body.status ?? '') as BookingStatus;
    if (!['pending', 'confirmed', 'completed', 'cancelled', 'date_conflict'].includes(status)) {
      throw new Error('Invalid status.');
    }
    const updated = await updateBooking(id, { status });
    revalidatePath('/', 'layout');
    return Response.json(updated);
  } catch (err) {
    return adminErrorResponse(err);
  }
}