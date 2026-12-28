import fs from 'fs';
import path from 'path';
import { uploadsDir } from '@/lib/demo-store';

const TYPES: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path: segments } = await params;
  const name = segments.join('/');
  if (name.includes('..') || segments.length !== 1) {
    return new Response('Not found', { status: 404 });
  }
  const full = path.join(uploadsDir('uploads'), name);
  if (!fs.existsSync(full)) return new Response('Not found', { status: 404 });
  const ext = path.extname(full).toLowerCase();
  return new Response(new Uint8Array(fs.readFileSync(full)), {
    headers: {
      'Content-Type': TYPES[ext] ?? 'application/octet-stream',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}