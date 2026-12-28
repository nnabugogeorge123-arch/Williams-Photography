import { adminErrorResponse, requireAdmin } from '@/lib/auth';
import { readReference } from '@/lib/media';

export async function GET(req: Request) {
  try {
    await requireAdmin();
    const storagePath = new URL(req.url).searchParams.get('path') ?? '';
    if (!storagePath) throw new Error('Missing path.');
    const result = await readReference(storagePath);
    if (!result) return new Response('Not found', { status: 404 });
    return new Response(new Uint8Array(result.data), {
      headers: {
        'Content-Type': result.contentType,
        'Cache-Control': 'private, max-age=300',
        'Content-Disposition': `inline; filename="${storagePath.split('/').pop()}"`,
      },
    });
  } catch (err) {
    return adminErrorResponse(err);
  }
}