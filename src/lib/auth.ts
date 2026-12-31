import 'server-only';
import crypto from 'crypto';
import { cookies } from 'next/headers';
import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { adminDemoPassword, adminEmail, isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from './config';

const COOKIE = 'wp_admin';
const MAX_AGE = 60 * 60 * 12;

// Derived from env only, so every serverless instance verifies the same cookie.
// A per-instance random secret (e.g. from the demo db) breaks across Vercel lambdas.
function demoSecret(): string {
  return crypto
    .createHash('sha256')
    .update(`williams-photography-admin-session:${adminDemoPassword}:${process.env.ADMIN_SESSION_SECRET ?? ''}`)
    .digest('hex');
}

function sign(payload: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(payload).digest('hex');
}

export async function createSupabaseServerClient() {
  const cookieStore = await cookies();
  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // called from a server component render; session refresh handled in routes
        }
      },
    },
  });
}

export async function adminLogin(email: string, password: string): Promise<boolean> {
  if (isSupabaseConfigured) {
    const sb = await createSupabaseServerClient();
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error || !data.user) return false;
    if (adminEmail && data.user.email?.toLowerCase() !== adminEmail.toLowerCase()) {
      await sb.auth.signOut();
      return false;
    }
    return true;
  }
  if (password !== adminDemoPassword) return false;
  const expiry = Date.now() + MAX_AGE * 1000;
  const payload = String(expiry);
  const value = `${payload}.${sign(payload, demoSecret())}`;
  const cookieStore = await cookies();
  cookieStore.set(COOKIE, value, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: MAX_AGE,
    path: '/',
  });
  return true;
}

export async function adminLogout(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE);
  if (isSupabaseConfigured) {
    const sb = await createSupabaseServerClient();
    await sb.auth.signOut();
  }
}

export async function isAdmin(): Promise<boolean> {
  if (isSupabaseConfigured) {
    const sb = await createSupabaseServerClient();
    const { data } = await sb.auth.getUser();
    if (!data.user) return false;
    if (adminEmail) return data.user.email?.toLowerCase() === adminEmail.toLowerCase();
    return true;
  }
  const cookieStore = await cookies();
  const raw = cookieStore.get(COOKIE)?.value;
  if (!raw) return false;
  const [payload, mac] = raw.split('.');
  if (!payload || !mac) return false;
  const expected = sign(payload, demoSecret());
  const a = Buffer.from(mac);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  return Number(payload) > Date.now();
}

export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) {
    throw new AdminAuthError();
  }
}

export class AdminAuthError extends Error {
  constructor() {
    super('Unauthorized');
    this.name = 'AdminAuthError';
  }
}

export function adminErrorResponse(err: unknown): Response {
  if (err instanceof AdminAuthError) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const message = err instanceof Error ? err.message : 'Unexpected error';
  return Response.json({ error: message }, { status: 400 });
}