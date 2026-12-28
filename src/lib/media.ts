import 'server-only';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { isSupabaseConfigured } from './config';
import { serviceClient } from './supabase';
import { uploadsDir } from './demo-store';

export const COVERS_BUCKET = 'covers';
export const REFERENCES_BUCKET = 'reference-images';

const IMAGE_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/heic': 'heic',
};

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export function validateImage(file: File): string {
  const ext = IMAGE_TYPES[file.type];
  if (!ext) throw new Error('Only JPEG, PNG, WebP or HEIC images are allowed.');
  if (file.size > MAX_UPLOAD_BYTES) throw new Error('Image exceeds the 10MB limit.');
  if (file.size === 0) throw new Error('Empty file.');
  return ext;
}

/** Public service-card cover. Returns a URL or media path usable in <img>. */
export async function saveCover(file: File): Promise<string> {
  const ext = validateImage(file);
  const name = `${crypto.randomBytes(10).toString('hex')}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  if (isSupabaseConfigured) {
    const sb = serviceClient();
    const { error } = await sb.storage.from(COVERS_BUCKET).upload(name, buffer, {
      contentType: file.type,
      upsert: false,
    });
    if (error) throw new Error(error.message);
    const { data } = sb.storage.from(COVERS_BUCKET).getPublicUrl(name);
    return data.publicUrl;
  }
  fs.writeFileSync(path.join(uploadsDir('uploads'), name), buffer);
  return `/api/media/${name}`;
}

/** Private client reference image. Returns a storage path recorded on the booking. */
export async function saveReference(file: File, draftId: string): Promise<string> {
  const ext = validateImage(file);
  const safeDraft = draftId.replace(/[^a-zA-Z0-9-]/g, '').slice(0, 40) || 'draft';
  const name = `${safeDraft}/${crypto.randomBytes(10).toString('hex')}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  if (isSupabaseConfigured) {
    const { error } = await serviceClient().storage.from(REFERENCES_BUCKET).upload(name, buffer, {
      contentType: file.type,
      upsert: false,
    });
    if (error) throw new Error(error.message);
    return name;
  }
  const dir = path.join(uploadsDir('references'), safeDraft);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, path.basename(name)), buffer);
  return name;
}

/** Admin-only access to a private reference image. */
export async function readReference(storagePath: string): Promise<{ data: Buffer; contentType: string } | null> {
  if (storagePath.includes('..')) return null;
  if (isSupabaseConfigured) {
    const { data, error } = await serviceClient().storage.from(REFERENCES_BUCKET).download(storagePath);
    if (error || !data) return null;
    return { data: Buffer.from(await data.arrayBuffer()), contentType: data.type || 'image/jpeg' };
  }
  const full = path.join(uploadsDir('references'), storagePath);
  if (!full.startsWith(uploadsDir('references')) || !fs.existsSync(full)) return null;
  const ext = path.extname(full).toLowerCase();
  const contentType =
    ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : ext === '.heic' ? 'image/heic' : 'image/jpeg';
  return { data: fs.readFileSync(full), contentType };
}