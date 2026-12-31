import { revalidatePath } from 'next/cache';
import { adminErrorResponse, requireAdmin } from '@/lib/auth';
import { updateCategory, updatePackage } from '@/lib/data';
import { saveCover } from '@/lib/media';

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const form = await req.formData();
    const file = form.get('file');
    const targetType = String(form.get('target_type') ?? '');
    const targetId = String(form.get('target_id') ?? '');
    if (!(file instanceof File)) throw new Error('No file provided.');
    if (!targetId) throw new Error('Missing target id.');
    const url = await saveCover(file);
    if (targetType === 'category') {
      await updateCategory(targetId, { cover_image: url });
    } else if (targetType === 'package') {
      await updatePackage(targetId, { image: url });
    } else {
      throw new Error('Invalid target type.');
    }
    revalidatePath('/', 'layout');
    return Response.json({ url });
  } catch (err) {
    return adminErrorResponse(err);
  }
}