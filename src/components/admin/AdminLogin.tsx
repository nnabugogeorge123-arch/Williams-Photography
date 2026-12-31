'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { IconLock, IconSpinner } from '../Icons';

export default function AdminLogin({ supabaseMode }: { supabaseMode: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
        signal: controller.signal,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || `Login failed (HTTP ${res.status}).`);
      // Confirm the session cookie is actually accepted before leaving the form.
      const probe = await fetch('/api/admin/data', { signal: controller.signal });
      if (probe.status === 401) {
        throw new Error('Signed in, but the session was not accepted on the next request. Please try again.');
      }
      if (!probe.ok) throw new Error(`Session check failed (HTTP ${probe.status}).`);
      router.refresh();
    } catch (err) {
      const message =
        err instanceof DOMException && err.name === 'AbortError'
          ? 'Login timed out. Check your connection and try again.'
          : err instanceof TypeError
            ? 'Could not reach the server. Check your connection and try again.'
            : err instanceof Error
              ? err.message
              : 'Login failed.';
      setError(message);
      setBusy(false);
    } finally {
      clearTimeout(timer);
    }
  }

  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-alabaster px-gutter-md py-section text-on-alabaster">
      <form onSubmit={submit} className="w-full max-w-md rounded-sm border border-outline-light bg-alabaster-elevated p-gutter-xl">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-obsidian text-champagne">
          <IconLock className="h-6 w-6" />
        </span>
        <p className="eyebrow mt-gutter-lg text-champagne-deep">Studio CMS</p>
        <h1 className="mt-gutter-sm font-headline text-headline-md uppercase">Admin Sign In</h1>
        <p className="mt-gutter-sm font-body text-body-md text-muted-light">
          {supabaseMode
            ? 'Sign in with the studio admin account (Supabase Auth).'
            : 'Demo mode: enter the studio password (ADMIN_DEMO_PASSWORD, default "williams-admin").'}
        </p>
        <div className="mt-gutter-lg flex flex-col gap-gutter-lg">
          {supabaseMode && (
            <label className="flex flex-col gap-gutter-xs">
              <span className="field-label">Admin Email</span>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input-light" autoComplete="username" />
            </label>
          )}
          <label className="flex flex-col gap-gutter-xs">
            <span className="field-label">{supabaseMode ? 'Password' : 'Studio Password'}</span>
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="input-light" autoComplete="current-password" />
          </label>
          {error && <p className="font-body text-body-md text-error">{error}</p>}
          <button type="submit" disabled={busy} className="btn-dark w-full">
            {busy ? <><IconSpinner className="h-4 w-4" /> Signing in…</> : 'Sign In'}
          </button>
        </div>
      </form>
    </div>
  );
}