import { createInquiry } from '@/lib/data';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body.name ?? '').trim();
    const email = String(body.email ?? '').trim();
    const message = String(body.message ?? '').trim().slice(0, 4000);
    if (name.length < 2) throw new Error('Please enter your full name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Please enter a valid email address.');
    if (message.length < 5) throw new Error('Please write a short message.');
    await createInquiry(name, email, message);
    return Response.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Could not send inquiry.';
    return Response.json({ error: message }, { status: 400 });
  }
}