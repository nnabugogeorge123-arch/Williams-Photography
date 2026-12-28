'use client';

import { useState } from 'react';
import { api, type AdminData, type ToastFn } from './shared';
import { IconSpinner, IconTrash } from '../Icons';

export default function CalendarPanel({
  data,
  refresh,
  toast,
}: {
  data: AdminData;
  refresh: () => Promise<void>;
  toast: ToastFn;
}) {
  const [date, setDate] = useState('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  async function block(e: React.FormEvent) {
    e.preventDefault();
    if (!date) return;
    setBusy(true);
    try {
      await api('/api/admin/blocked-dates', 'POST', { date, reason });
      toast(`${date} blocked`);
      setDate('');
      setReason('');
      await refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Block failed', 'error');
    } finally {
      setBusy(false);
    }
  }

  async function unblock(id: string, d: string) {
    try {
      await api(`/api/admin/blocked-dates?id=${id}`, 'DELETE');
      toast(`${d} unblocked`);
      await refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unblock failed', 'error');
    }
  }

  return (
    <div className="grid grid-cols-1 gap-gutter-xl md:grid-cols-2">
      <form onSubmit={block} className="flex flex-col gap-gutter-md rounded-sm border border-outline-light bg-alabaster-elevated p-gutter-xl">
        <h2 className="font-headline text-title-lg uppercase">Block a Studio Date</h2>
        <p className="font-body text-body-md text-muted-light">
          Blocked dates are immediately removed from the client booking calendar.
        </p>
        <label className="flex flex-col gap-gutter-xs">
          <span className="field-label">Date</span>
          <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className="input-light tabular-nums" />
        </label>
        <label className="flex flex-col gap-gutter-xs">
          <span className="field-label">Reason (optional)</span>
          <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Studio Maintenance" className="input-light" />
        </label>
        <button type="submit" disabled={busy || !date} className="btn-dark self-start">
          {busy ? <IconSpinner className="h-4 w-4" /> : 'Block Date'}
        </button>
      </form>

      <div className="flex flex-col gap-gutter-md rounded-sm border border-outline-light bg-alabaster-elevated p-gutter-xl">
        <h2 className="font-headline text-title-lg uppercase">Currently Blocked Dates</h2>
        {data.blocked_dates.length === 0 ? (
          <p className="font-body text-body-md text-muted-light">No dates are blocked. The full calendar is open to clients.</p>
        ) : (
          <ul className="divide-y divide-outline-light">
            {data.blocked_dates.map((b) => (
              <li key={b.id} className="flex items-center justify-between gap-gutter-md py-gutter-sm">
                <span className="font-mono text-mono-sm tabular-nums">
                  {b.date} · <span className="text-muted-light">{b.reason}</span>
                </span>
                <button
                  type="button"
                  onClick={() => unblock(b.id, b.date)}
                  className="inline-flex cursor-pointer touch-manipulation items-center gap-gutter-xs font-label text-label-sm uppercase text-error hover:underline"
                >
                  <IconTrash className="h-3.5 w-3.5" /> Unblock
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}