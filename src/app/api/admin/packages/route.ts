import { revalidatePath } from 'next/cache';
import { adminErrorResponse, requireAdmin } from '@/lib/auth';
import { createPackage, deletePackage, updatePackage } from '@/lib/data';
import type { Package } from '@/lib/types';

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const category_id = String(body.category_id ?? '');
    const outfit_count = Number(body.outfit_count);
    const edited_images = Number(body.edited_images);
    const price_ngn = Number(body.price_ngn);
    if (!category_id) throw new Error('Missing category.');
    if (!Number.isInteger(outfit_count) || outfit_count < 1) throw new Error('Outfit count must be at least 1.');
    if (!Number.isInteger(edited_images) || edited_images < 1) throw new Error('Edited image count must be at least 1.');
    if (!Number.isInteger(price_ngn) || price_ngn < 1000) throw new Error('Price must be at least ₦1,000.');
    const name =
      String(body.name ?? '').trim() ||
      `${outfit_count} Outfit${outfit_count > 1 ? 's' : ''} (${edited_images} edited pictures)`;
    const pkg = await createPackage({ category_id, name, outfit_count, edited_images, price_ngn });
    revalidatePath('/', 'layout');
    return Response.json(pkg);
  } catch (err) {
    return adminErrorResponse(err);
  }
}

export async function PATCH(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const id = String(body.id ?? '');
    if (!id) throw new Error('Missing package id.');
    const patch: Partial<Package> = {};
    if (typeof body.name === 'string') patch.name = body.name.trim();
    if (typeof body.image === 'string') patch.image = body.image;
    if (typeof body.active === 'boolean') patch.active = body.active;
    if (typeof body.sort_order === 'number') patch.sort_order = body.sort_order;
    for (const key of ['outfit_count', 'edited_images', 'price_ngn'] as const) {
      if (body[key] !== undefined) {
        const n = Number(body[key]);
        if (!Number.isInteger(n) || n < 1) throw new Error(`${key} must be a positive whole number.`);
        patch[key] = n;
      }
    }
    const updated = await updatePackage(id, patch);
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
    if (!id) throw new Error('Missing package id.');
    await deletePackage(id);
    revalidatePath('/', 'layout');
    return Response.json({ ok: true });
  } catch (err) {
    return adminErrorResponse(err);
  }
}