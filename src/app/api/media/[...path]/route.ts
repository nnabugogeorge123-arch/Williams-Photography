import path from 'path';
import { readUpload } from '@/lib/demo-store';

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
  const data = readUpload('uploads', name);
  if (!data) return new Response('Not found', { status: 404 });
  const ext = path.extname(name).toLowerCase();
  return new Response(new Uint8Array(data), {
    headers: {
      'Content-Type': TYPES[ext] ?? 'application/octet-stream',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}