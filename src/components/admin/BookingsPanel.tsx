'use client';

import { useMemo, useState } from 'react';
import { api, statusLabels, statusStyles, type AdminData, type ToastFn } from './shared';
import { formatNaira } from '@/lib/currency';
import type { Booking } from '@/lib/types';
import { IconCheck, IconClose, IconSpinner } from '../Icons';

export default function BookingsPanel({
  data,
  refresh,
  toast,
}: {
  data: AdminData;
  refresh: () => Promise<void>;
  toast: ToastFn;
}) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [lightbox, setLightbox] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const bookings = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.bookings.filter((b) => {
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (!q) return true;
      return [b.client_name, b.reference, b.email, b.phone, b.category_name].some((v) => v.toLowerCase().includes(q));
    });
  }, [data.bookings, query, statusFilter]);

  const refsFor = (b: Booking) => data.references.filter((r) => r.booking_id === b.id);

  async function setStatus(b: Booking, status: string) {
    setBusyId(b.id);
    try {
      await api('/api/admin/bookings', 'PATCH', { id: b.id, status });
      toast(`Booking ${b.reference} → ${statusLabels[status]}`);
      await refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Update failed', 'error');
    } finally {
      setBusyId(null);
    }
  }

  async function markBalance(b: Booking) {
    setBusyId(b.id);
    try {
      await api('/api/admin/bookings', 'PATCH', { id: b.id, mark_balance_paid: true });
      toast(`30% balance recorded for ${b.reference}`);
      await refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Update failed', 'error');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="flex flex-col gap-gutter-md">
      <div className="flex flex-wrap items-center gap-gutter-md">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search client, reference, email…"
          className="input-light max-w-xs"
          aria-label="Search bookings"
        />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-light max-w-[180px]" aria-label="Filter by status">
          <option value="all">All statuses</option>
          {Object.entries(statusLabels).map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>
        <p className="font-body text-body-md text-muted-light" aria-live="polite">
          {bookings.length} booking{bookings.length === 1 ? '' : 's'}
        </p>
      </div>

      {bookings.length === 0 ? (
        <div className="rounded-sm border border-outline-light bg-alabaster-elevated p-gutter-xl text-center font-body text-body-lg text-muted-light">
          No bookings match. New bookings appear here the moment a client checks out.
        </div>
      ) : (
        <div className="w-full overflow-x-auto rounded-sm border border-outline-light bg-alabaster-elevated">
          <table className="w-full min-w-[900px] border-collapse text-left">
            <thead className="bg-obsidian text-on-obsidian">
              <tr>
                {['Client', 'Session & Package', 'Shoot Date', 'Status', '70% Deposit', '30% Balance', 'References'].map((h) => (
                  <th key={h} scope="col" className="px-gutter-md py-gutter-md font-label text-label-sm uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-light">
              {bookings.map((b) => {
                const refs = refsFor(b);
                const depositPaid = Boolean(b.deposit_paid_at);
                const balancePaid = Boolean(b.balance_paid_at);
                return (
                  <tr key={b.id} className="align-top">
                    <td className="px-gutter-md py-gutter-md">
                      <p className="font-body text-body-md font-semibold">{b.client_name}</p>
                      <p className="font-mono text-mono-sm text-muted-light">{b.reference}</p>
                      <p className="font-body text-body-md tabular-nums text-muted-light">{b.phone}</p>
                      <p className="max-w-[180px] truncate font-body text-body-md text-muted-light">{b.email}</p>
                      {b.notes && <p className="mt-1 max-w-[200px] font-body text-[12px] italic text-muted-light">“{b.notes}”</p>}
                    </td>
                    <td className="px-gutter-md py-gutter-md font-body text-body-md">
                      <p>{b.category_name}</p>
                      <p className="text-muted-light">{b.package_name}</p>
                      <p className="mt-1 font-semibold tabular-nums text-champagne-deep">{formatNaira(b.total_price)}</p>
                    </td>
                    <td className="px-gutter-md py-gutter-md font-body text-body-md tabular-nums">
                      {new Date(`${b.shoot_date}T12:00:00`).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="px-gutter-md py-gutter-md">
                      <span className={`inline-block rounded-full border px-gutter-sm py-gutter-xs font-label text-label-sm uppercase ${statusStyles[b.status]}`}>
                        {statusLabels[b.status]}
                      </span>
                      <div className="mt-gutter-sm flex items-center gap-gutter-xs">
                        <select
                          value={b.status}
                          disabled={busyId === b.id}
                          onChange={(e) => setStatus(b, e.target.value)}
                          className="input-light !w-auto !py-1 !text-[12px]"
                          aria-label={`Change status for ${b.reference}`}
                        >
                          {Object.entries(statusLabels).map(([v, l]) => (
                            <option key={v} value={v}>{l}</option>
                          ))}
                        </select>
                        {busyId === b.id && <IconSpinner className="h-4 w-4 text-muted-light" />}
                      </div>
                    </td>
                    <td className="px-gutter-md py-gutter-md font-body text-body-md">
                      <p className={`font-semibold tabular-nums ${depositPaid ? 'text-success' : 'text-muted-light'}`}>{formatNaira(b.deposit_amount)}</p>
                      <p className="font-label text-label-sm uppercase text-muted-light">{depositPaid ? 'Paid' : 'Awaiting'}</p>
                      {b.paystack_reference && <p className="mt-1 max-w-[140px] truncate font-mono text-[11px] text-muted-light">{b.paystack_reference}</p>}
                    </td>
                    <td className="px-gutter-md py-gutter-md font-body text-body-md">
                      <p className={`font-semibold tabular-nums ${balancePaid ? 'text-success' : ''}`}>{formatNaira(b.balance_due)}</p>
                      {balancePaid ? (
                        <p className="inline-flex items-center gap-gutter-xs font-label text-label-sm uppercase text-success">
                          <IconCheck className="h-3.5 w-3.5" /> Settled
                        </p>
                      ) : b.status === 'confirmed' || b.status === 'completed' ? (
                        <button
                          type="button"
                          disabled={busyId === b.id}
                          onClick={() => markBalance(b)}
                          className="mt-1 cursor-pointer touch-manipulation rounded-sm border border-outline-light px-gutter-sm py-gutter-xs font-label text-label-sm uppercase transition-colors hover:border-champagne hover:bg-champagne hover:text-on-champagne"
                        >
                          Mark Paid
                        </button>
                      ) : (
                        <p className="font-label text-label-sm uppercase text-muted-light">Due shoot day</p>
                      )}
                    </td>
                    <td className="px-gutter-md py-gutter-md">
                      {refs.length === 0 ? (
                        <span className="font-body text-body-md text-muted-light">—</span>
                      ) : (
                        <div className="flex flex-wrap gap-gutter-xs">
                          {refs.map((r) => (
                            <button
                              key={r.id}
                              type="button"
                              onClick={() => setLightbox(r.path)}
                              aria-label="View reference image"
                              className="h-14 w-11 cursor-pointer touch-manipulation overflow-hidden rounded-sm border border-outline-light transition-colors hover:border-champagne"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={`/api/admin/reference?path=${encodeURIComponent(r.path)}`} alt="Client reference" className="h-full w-full object-cover object-top" />
                            </button>
                          ))}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {lightbox && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-obsidian/85 p-gutter-md backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Reference image viewer"
          onClick={() => setLightbox(null)}
        >
          <div className="relative max-h-full w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/api/admin/reference?path=${encodeURIComponent(lightbox)}`}
              alt="Client reference full size"
              className="max-h-[75vh] w-full rounded-sm border border-outline-dark object-contain"
            />
            <div className="mt-gutter-md flex items-center justify-between">
              <a
                href={`/api/admin/reference?path=${encodeURIComponent(lightbox)}`}
                download
                className="btn-primary !py-gutter-sm"
              >
                Download Image
              </a>
              <button type="button" onClick={() => setLightbox(null)} className="btn-outline-dark !py-gutter-sm">
                <IconClose className="h-4 w-4" /> Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}