import { revalidatePath } from 'next/cache';
import { adminErrorResponse, requireAdmin } from '@/lib/auth';
import { createCategory, deleteCategory, updateCategory } from '@/lib/data';
import type { Category } from '@/lib/types';

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const name = String(body.name ?? '').trim();
    const slug = String(body.slug ?? '').trim().toLowerCase();
    if (name.length < 2) throw new Error('Category name is required.');
    if (!/^[a-z0-9-]{2,60}$/.test(slug)) throw new Error('Slug must be lowercase letters, numbers and dashes.');
    const category = await createCategory({
      name,
      slug,
      tagline: String(body.tagline ?? '').trim(),
      group_tag: (['indoor', 'outdoor', 'prewedding', 'milestone'].includes(body.group_tag)
        ? body.group_tag
        : 'indoor') as Category['group_tag'],
    });
    revalidatePath('/', 'layout');
    return Response.json(category);
  } catch (err) {
    return adminErrorResponse(err);
  }
}

export async function PATCH(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const id = String(body.id ?? '');
    if (!id) throw new Error('Missing category id.');
    const patch: Partial<Category> = {};
    if (typeof body.name === 'string') patch.name = body.name.trim();
    if (typeof body.tagline === 'string') patch.tagline = body.tagline.trim();
    if (typeof body.cover_image === 'string') patch.cover_image = body.cover_image;
    if (typeof body.active === 'boolean') patch.active = body.active;
    if (typeof body.sort_order === 'number') patch.sort_order = body.sort_order;
    if (['indoor', 'outdoor', 'prewedding', 'milestone'].includes(body.group_tag)) patch.group_tag = body.group_tag;
    const updated = await updateCategory(id, patch);
    revalidatePath('/', 'layout');
    return Response.json(updated);
  } catch (err) {
    return adminErrorResponse(err);
  }
}

export async function DELETE(req: Request) {
  try {
    await requireAdmin();
    const id = new URL(req.url).searchParams.get('id') ?? '';
    if (!id) throw new Error('Missing category id.');
    await deleteCategory(id);
    revalidatePath('/', 'layout');
    return Response.json({ ok: true });
  } catch (err) {
    return adminErrorResponse(err);
  }
}