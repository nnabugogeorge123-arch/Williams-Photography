'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import AdminShell, { ADMIN_SECTIONS, type SectionId } from './AdminShell';
import ServicesPanel from './ServicesPanel';
import BookingsPanel from './BookingsPanel';
import CalendarPanel from './CalendarPanel';
import InquiriesPanel from './InquiriesPanel';
import HeroMediaPanel from './HeroMediaPanel';
import SiteContentPanel from './SiteContentPanel';
import { statusLabels, statusStyles, type AdminData } from './shared';
import { formatNaira } from '@/lib/currency';
import { IconArrowRight, IconCheck, IconSpinner } from '../Icons';

const SECTION_INTROS: Record<SectionId, string> = {
  overview: 'Studio operations at a glance.',
  hero: 'Homepage hero slideshow, animation frames and headline copy.',
  services: 'Service categories, packages, outfit counts and ₦ pricing.',
  bookings: 'Client bookings, deposits, balances and reference images.',
  calendar: 'Dates the studio is unavailable for new bookings.',
  inquiries: 'Messages sent through the contact form.',
  site: 'The photography journey story, contact channels and location.',
};

export default function AdminDashboard() {
  const router = useRouter();
  const [data, setData] = useState<AdminData | null>(null);
  const [error, setError] = useState('');
  const [section, setSection] = useState<SectionId>('overview');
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
      <div className="flex min-h-screen flex-col items-center justify-center gap-gutter-md bg-alabaster px-gutter-md text-on-alabaster">
        <p className="font-body text-body-lg text-error">{error}</p>
        <button type="button" onClick={() => { setError(''); load().catch((e) => setError(String(e))); }} className="btn-dark">
          Retry
        </button>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-alabaster text-muted-light">
        <IconSpinner className="h-7 w-7 animate-spin" />
      </div>
    );
  }

  const pendingCount = data.bookings.filter((b) => b.status === 'pending').length;
  const currentLabel = ADMIN_SECTIONS.find((s) => s.id === section)?.label ?? 'Overview';

  return (
    <AdminShell section={section} onSelect={setSection} onLogout={() => void logout()} pendingBookings={pendingCount}>
      <div>
        <p className="eyebrow text-champagne-deep">Operations &amp; Gallery CMS</p>
        <h1 className="mt-gutter-xs font-headline text-headline-lg-mobile uppercase md:text-headline-lg">
          {currentLabel}
        </h1>
        <p className="mt-gutter-sm font-body text-body-md text-muted-light">{SECTION_INTROS[section]}</p>
      </div>

      {section === 'overview' && <Overview data={data} onNavigate={setSection} />}
      {section === 'hero' && <HeroMediaPanel data={data} refresh={refresh} toast={toast} />}
      {section === 'services' && <ServicesPanel data={data} refresh={refresh} toast={toast} />}
      {section === 'bookings' && <BookingsPanel data={data} refresh={refresh} toast={toast} />}
      {section === 'calendar' && <CalendarPanel data={data} refresh={refresh} toast={toast} />}
      {section === 'inquiries' && <InquiriesPanel data={data} />}
      {section === 'site' && <SiteContentPanel data={data} refresh={refresh} toast={toast} />}

      {toastState && (
        <div
          role="status"
          className={`fixed bottom-gutter-lg left-1/2 z-[80] flex -translate-x-1/2 animate-fade-up items-center gap-gutter-sm rounded-sm px-gutter-lg py-gutter-sm font-label text-label-sm uppercase shadow-lg ${
            toastState.kind === 'success' ? 'bg-success text-on-success' : 'bg-error text-on-error'
          }`}
        >
          <IconCheck className="h-4 w-4" /> {toastState.message}
        </div>
      )}
    </AdminShell>
  );
}

function Overview({ data, onNavigate }: { data: AdminData; onNavigate: (id: SectionId) => void }) {
  const confirmedCount = data.bookings.filter((b) => ['confirmed', 'completed'].includes(b.status)).length;
  const pendingCount = data.bookings.filter((b) => b.status === 'pending').length;
  const depositsCollected = data.bookings
    .filter((b) => b.deposit_paid_at && b.status !== 'cancelled')
    .reduce((sum, b) => sum + b.deposit_amount, 0);
  const recent = data.bookings.slice(0, 5);

  return (
    <div className="flex flex-col gap-gutter-xl">
      <div className="grid grid-cols-2 gap-gutter-md lg:grid-cols-4">
        <Metric label="Active Categories" value={String(data.categories.filter((c) => c.active).length)} />
        <Metric label="Confirmed Bookings" value={String(confirmedCount)} />
        <Metric label="70% Deposits Collected" value={formatNaira(depositsCollected)} accent />
        <Metric label="Pending Bookings" value={String(pendingCount)} />
        <Metric label="Hero Slides Live" value={String(data.site.hero.slides.length)} />
        <Metric label="Active Packages" value={String(data.packages.filter((p) => p.active).length)} />
        <Metric label="Blocked Dates" value={String(data.blocked_dates.length)} />
        <Metric label="Inquiries" value={String(data.inquiries.length)} />
      </div>

      <div className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-3">
        <div className="rounded-sm border border-outline-light bg-alabaster-elevated p-gutter-lg lg:col-span-2">
          <div className="flex items-center justify-between gap-gutter-md">
            <p className="eyebrow text-champagne-deep">Latest Bookings</p>
            <button
              type="button"
              onClick={() => onNavigate('bookings')}
              className="inline-flex cursor-pointer touch-manipulation select-none items-center gap-gutter-xs font-label text-label-sm uppercase text-champagne-deep transition-colors hover:text-on-alabaster"
            >
              All Bookings <IconArrowRight className="h-4 w-4" />
            </button>
          </div>
          {recent.length === 0 ? (
            <p className="mt-gutter-md font-body text-body-md text-muted-light">
              No bookings yet. New bookings appear here the moment a client checks out.
            </p>
          ) : (
            <ul className="mt-gutter-md divide-y divide-outline-light">
              {recent.map((b) => (
                <li key={b.id} className="flex flex-wrap items-center gap-gutter-sm py-gutter-md">
                  <span className="font-mono text-mono-sm tabular-nums text-champagne-deep">{b.reference}</span>
                  <span className="flex-1 font-body text-body-md font-semibold">{b.client_name}</span>
                  <span className="font-body text-body-md tabular-nums text-muted-light">{b.shoot_date}</span>
                  <span className={`rounded-full border px-2 py-0.5 font-label text-[10px] uppercase ${statusStyles[b.status] ?? ''}`}>
                    {statusLabels[b.status] ?? b.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-sm border border-outline-dark bg-obsidian p-gutter-lg text-on-obsidian">
          <p className="eyebrow text-champagne">Quick Actions</p>
          <div className="mt-gutter-md flex flex-col gap-gutter-sm">
            {(
              [
                ['hero', 'Upload hero slides'],
                ['services', 'Edit pricing & covers'],
                ['calendar', 'Block a studio date'],
                ['site', 'Update story & contact'],
              ] as [SectionId, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                className="flex cursor-pointer touch-manipulation select-none items-center justify-between gap-gutter-sm rounded-sm border border-outline-dark px-gutter-md py-gutter-md text-left font-label text-label-sm uppercase text-muted-dark transition-colors hover:border-champagne hover:text-champagne"
              >
                {label} <IconArrowRight className="h-4 w-4" />
              </button>
            ))}
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex cursor-pointer touch-manipulation select-none items-center justify-between gap-gutter-sm rounded-sm bg-champagne px-gutter-md py-gutter-md font-label text-label-sm uppercase text-on-champagne transition-opacity hover:opacity-90"
            >
              View Live Site <IconArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

function Metric({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="rounded-sm border border-outline-light bg-alabaster-elevated px-gutter-lg py-gutter-md">
      <span className="block font-label text-label-sm uppercase text-muted-light">{label}</span>
      <span className={`mt-gutter-xs block font-headline text-title-lg tabular-nums ${accent ? 'text-champagne-deep' : 'text-on-alabaster'}`}>
        {value}
      </span>
    </div>
  );
}