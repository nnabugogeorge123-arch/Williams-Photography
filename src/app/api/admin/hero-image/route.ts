import { revalidatePath } from 'next/cache';
import { adminErrorResponse, requireAdmin } from '@/lib/auth';
import { saveCover } from '@/lib/media';

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const form = await req.formData();
    const file = form.get('file');
    if (!(file instanceof File)) throw new Error('No file provided.');
    const url = await saveCover(file);
    revalidatePath('/', 'layout');
    return Response.json({ url });
  } catch (err) {
    return adminErrorResponse(err);
  }
}