import { adminLogin } from '@/lib/auth';
import { isSupabaseConfigured } from '@/lib/config';

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();
    const ok = await adminLogin(String(email ?? ''), String(password ?? ''));
    if (!ok) {
      return Response.json(
        { error: isSupabaseConfigured ? 'Invalid admin credentials.' : 'Incorrect studio password.' },
        { status: 401 }
      );
    }
    return Response.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Login failed.';
    return Response.json({ error: `Login failed: ${message}` }, { status: 400 });
  }
}