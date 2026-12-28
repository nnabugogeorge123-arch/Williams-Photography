import { saveReference } from '@/lib/media';

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get('file');
    const draftId = String(form.get('draft_id') ?? '');
    if (!(file instanceof File)) throw new Error('No file provided.');
    if (!draftId) throw new Error('Missing draft id.');
    const path = await saveReference(file, draftId);
    return Response.json({ path });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Upload failed.';
    return Response.json({ error: message }, { status: 400 });
  }
}