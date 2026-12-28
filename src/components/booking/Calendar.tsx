'use client';

import { useEffect, useMemo, useState } from 'react';
import type { Availability } from '@/lib/types';
import { IconChevronLeft, IconChevronRight, IconSpinner } from '../Icons';

export function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function monthKey(y: number, m: number): string {
  return `${y}-${String(m + 1).padStart(2, '0')}`;
}

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export default function Calendar({
  value,
  onSelect,
}: {
  value: string | null;
  onSelect: (date: string) => void;
}) {
  const today = todayISO();
  const initial = value ?? today;
  const [year, setYear] = useState(Number(initial.slice(0, 4)));
  const [month, setMonth] = useState(Number(initial.slice(5, 7)) - 1);
  const [availability, setAvailability] = useState<Availability | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const key = monthKey(year, month);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    fetch(`/api/availability?month=${key}`)
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Could not load availability.');
        if (!cancelled) setAvailability(json as Availability);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Could not load availability.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [key]);

  const cells = useMemo(() => {
    const first = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const lead = (first.getDay() + 6) % 7; // Monday-first
    const list: (string | null)[] = Array(lead).fill(null);
    for (let d = 1; d <= daysInMonth; d++) {
      list.push(`${key}-${String(d).padStart(2, '0')}`);
    }
    return list;
  }, [year, month, key]);

  const maxMonth = new Date();
  maxMonth.setMonth(maxMonth.getMonth() + 12);
  const canPrev = new Date(year, month, 1) > new Date(Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 1, 1);
  const canNext = new Date(year, month + 1, 1) <= maxMonth;

  const nav = (dir: -1 | 1) => {
    const d = new Date(year, month + dir, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  };

  const blocked = new Set(availability?.blocked ?? []);
  const booked = new Set(availability?.booked ?? []);

  return (
    <div className="rounded-sm border border-outline-dark bg-charcoal-elevated p-gutter-md md:p-gutter-lg">
      <div className="flex items-center justify-between">
        <button
          type="button"
          aria-label="Previous month"
          disabled={!canPrev}
          onClick={() => nav(-1)}
          className="inline-flex h-11 w-11 cursor-pointer touch-manipulation items-center justify-center rounded-sm border border-outline-dark text-on-charcoal transition-colors hover:border-champagne disabled:cursor-not-allowed disabled:opacity-30"
        >
          <IconChevronLeft />
        </button>
        <p className="font-headline text-title-md uppercase text-on-charcoal">
          {MONTHS[month]} <span className="tabular-nums text-champagne">{year}</span>
        </p>
        <button
          type="button"
          aria-label="Next month"
          disabled={!canNext}
          onClick={() => nav(1)}
          className="inline-flex h-11 w-11 cursor-pointer touch-manipulation items-center justify-center rounded-sm border border-outline-dark text-on-charcoal transition-colors hover:border-champagne disabled:cursor-not-allowed disabled:opacity-30"
        >
          <IconChevronRight />
        </button>
      </div>

      <div className="mt-gutter-md grid grid-cols-7 gap-1">
        {WEEKDAYS.map((d) => (
          <span key={d} className="py-gutter-xs text-center font-label text-label-sm uppercase text-muted-dark">
            {d}
          </span>
        ))}
        {cells.map((date, i) => {
          if (!date) return <span key={`empty-${i}`} />;
          const isPast = date < today;
          const isBlocked = blocked.has(date);
          const isBooked = booked.has(date);
          const disabled = isPast || isBlocked || isBooked || loading;
          const selected = value === date;
          const day = Number(date.slice(8, 10));
          return (
            <button
              key={date}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(date)}
              aria-label={`${date}${isBooked ? ' (already booked)' : isBlocked ? ' (unavailable)' : ''}`}
              aria-pressed={selected}
              title={isBooked ? 'Already booked' : isBlocked ? 'Studio unavailable' : undefined}
              className={`relative aspect-square cursor-pointer touch-manipulation select-none rounded-sm font-body text-body-md tabular-nums transition-colors duration-state-change ${
                selected
                  ? 'bg-champagne font-semibold text-on-champagne'
                  : disabled
                    ? 'cursor-not-allowed text-outline-dark'
                    : 'text-on-charcoal hover:bg-outline-dark'
              } ${isBooked || isBlocked ? 'line-through decoration-error/70' : ''}`}
            >
              {day}
              {(isBooked || isBlocked) && !selected && (
                <span className={`absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full ${isBooked ? 'bg-error' : 'bg-champagne-deep'}`} />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-gutter-md flex flex-wrap items-center gap-gutter-md border-t border-outline-dark pt-gutter-md font-body text-body-md text-muted-dark">
        {loading ? (
          <span className="inline-flex items-center gap-gutter-sm"><IconSpinner className="h-4 w-4" /> Checking studio diary…</span>
        ) : error ? (
          <span className="text-error">{error}</span>
        ) : (
          <>
            <span className="inline-flex items-center gap-gutter-xs"><span className="h-2.5 w-2.5 rounded-sm bg-champagne" /> Selected</span>
            <span className="inline-flex items-center gap-gutter-xs"><span className="h-2.5 w-2.5 rounded-sm bg-error" /> Booked</span>
            <span className="inline-flex items-center gap-gutter-xs"><span className="h-2.5 w-2.5 rounded-sm bg-champagne-deep" /> Studio blocked</span>
          </>
        )}
      </div>
    </div>
  );
}