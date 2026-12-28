'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import ServicesPanel from './ServicesPanel';
import BookingsPanel from './BookingsPanel';
import CalendarPanel from './CalendarPanel';
import InquiriesPanel from './InquiriesPanel';
import { type AdminData } from './shared';
import { formatNaira } from '@/lib/currency';
import { IconCheck, IconSpinner } from '../Icons';

const TABS = [
  { id: 'services', label: 'Service Cards & Pricing' },
  { id: 'bookings', label: 'Bookings & References' },
  { id: 'calendar', label: 'Blocked Dates' },
  { id: 'inquiries', label: 'Inquiries' },
] as const;

type TabId = (typeof TABS)[number]['id'];

export default function AdminDashboard() {
  const router = useRouter();
  const [data, setData] = useState<AdminData | null>(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<TabId>('services');
  const [toastState, setToastState] = useState<{ message: string; kind: 'success' | 'error' } | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/data', { cache: 'no-store' });
    if (res.status === 401) {
      router.refresh();
      return;
    }
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Could not load dashboard data.');
    setData(json as AdminData);
  }, [router]);

  useEffect(() => {
    load().catch((err) => setError(err instanceof Error ? err.message : 'Load failed.'));
  }, [load]);

  const refresh = useCallback(async () => {
    try {
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Refresh failed.');
    }
  }, [load]);

  const toast = useCallback((message: string, kind: 'success' | 'error' = 'success') => {
    setToastState({ message, kind });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastState(null), 2600);
  }, []);

  async function logout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.refresh();
  }

  if (error) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-gutter-md bg-alabaster px-gutter-md text-on-alabaster">
        <p className="font-body text-body-lg text-error">{error}</p>
        <button type="button" onClick={() => { setError(''); load().catch((e) => setError(String(e))); }} className="btn-dark">
          Retry
        </button>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-alabaster text-muted-light">
        <IconSpinner className="h-7 w-7" />
      </div>
    );
  }

  const confirmedCount = data.bookings.filter((b) => ['confirmed', 'completed'].includes(b.status)).length;
  const depositsCollected = data.bookings
    .filter((b) => b.deposit_paid_at && b.status !== 'cancelled')
    .reduce((sum, b) => sum + b.deposit_amount, 0);

  return (
    <div className="bg-alabaster py-section text-on-alabaster">
      <div className="mx-auto flex max-w-7xl flex-col gap-gutter-xl px-gutter-md md:px-gutter-xl">
        <div className="flex flex-col justify-between gap-gutter-lg lg:flex-row lg:items-end">
          <div>
            <p className="eyebrow text-champagne-deep">Operations &amp; Gallery CMS</p>
            <h1 className="mt-gutter-xs font-headline text-headline-lg-mobile uppercase md:text-headline-lg">
              Admin Dashboard
            </h1>
          </div>
          <div className="flex flex-wrap items-stretch gap-gutter-md">
            <Metric label="Active Categories" value={String(data.categories.filter((c) => c.active).length)} />
            <Metric label="Confirmed Bookings" value={String(confirmedCount)} />
            <Metric label="70% Deposits Collected" value={formatNaira(depositsCollected)} accent />
            <button type="button" onClick={logout} className="btn-outline-light !py-gutter-sm self-center">
              Sign Out
            </button>
          </div>
        </div>

        <div role="tablist" aria-label="Admin sections" className="flex flex-wrap items-center gap-gutter-sm border-b border-outline-light pb-gutter-md">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`cursor-pointer touch-manipulation select-none rounded-full px-gutter-lg py-gutter-sm font-label text-label-sm uppercase transition-colors duration-state-change ${
                tab === t.id
                  ? 'bg-obsidian text-on-obsidian'
                  : 'border border-outline-light bg-alabaster-elevated text-on-alabaster hover:border-champagne'
              }`}
            >
              {t.label}
              {t.id === 'bookings' && data.bookings.filter((b) => b.status === 'pending').length > 0 && (
                <span className="ml-gutter-sm rounded-full bg-champagne px-1.5 py-0.5 text-[10px] text-on-champagne">
                  {data.bookings.filter((b) => b.status === 'pending').length}
                </span>
              )}
            </button>
          ))}
        </div>

        {tab === 'services' && <ServicesPanel data={data} refresh={refresh} toast={toast} />}
        {tab === 'bookings' && <BookingsPanel data={data} refresh={refresh} toast={toast} />}
        {tab === 'calendar' && <CalendarPanel data={data} refresh={refresh} toast={toast} />}
        {tab === 'inquiries' && <InquiriesPanel data={data} />}
      </div>

      {toastState && (
        <div
          role="status"
          className={`fixed bottom-gutter-lg left-1/2 z-[70] flex -translate-x-1/2 animate-fade-up items-center gap-gutter-sm rounded-sm px-gutter-lg py-gutter-sm font-label text-label-sm uppercase shadow-lg ${
            toastState.kind === 'success' ? 'bg-success text-on-success' : 'bg-error text-on-error'
          }`}
        >
          <IconCheck className="h-4 w-4" /> {toastState.message}
        </div>
      )}
    </div>
  );
}

function Metric({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="rounded-sm border border-outline-light bg-alabaster-elevated px-gutter-lg py-gutter-sm">
      <span className="block font-label text-label-sm uppercase text-muted-light">{label}</span>
      <span className={`font-headline text-title-lg tabular-nums ${accent ? 'text-champagne-deep' : 'text-on-alabaster'}`}>
        {value}
      </span>
    </div>
  );
}