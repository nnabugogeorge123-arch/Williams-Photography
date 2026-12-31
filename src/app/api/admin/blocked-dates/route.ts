import { revalidatePath } from 'next/cache';
import { adminErrorResponse, requireAdmin } from '@/lib/auth';
import { blockDate, unblockDate } from '@/lib/data';

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const date = String(body.date ?? '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('Pick a valid date.');
    const reason = String(body.reason ?? '').trim() || 'Admin Blocked';
    const blocked = await blockDate(date, reason);
    revalidatePath('/', 'layout');
    return Response.json(blocked);
  } catch (err) {
    return adminErrorResponse(err);
  }
}

export async function DELETE(req: Request) {
  try {
    await requireAdmin();
    const id = new URL(req.url).searchParams.get('id') ?? '';
    if (!id) throw new Error('Missing blocked date id.');
    await unblockDate(id);
    revalidatePath('/', 'layout');
    return Response.json({ ok: true });
  } catch (err) {
    return adminErrorResponse(err);
  }
}