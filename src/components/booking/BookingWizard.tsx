'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import Calendar, { todayISO } from './Calendar';
import ReferenceDropzone, { type RefItem } from './ReferenceDropzone';
import { formatNaira } from '@/lib/currency';
import { mediaUrl } from '@/lib/media-url';
import type { CatalogCategory } from '@/lib/types';
import {
  IconArrowLeft,
  IconArrowRight,
  IconCalendar,
  IconCamera,
  IconCheck,
  IconImage,
  IconLock,
  IconSpinner,
} from '../Icons';

const STORAGE_KEY = 'wp-booking-draft-v1';
const STEPS = ['Category', 'Package', 'Date', 'Details', 'Checkout'];

interface Draft {
  draftId: string;
  step: number;
  categoryId: string | null;
  packageId: string | null;
  date: string | null;
  name: string;
  phone: string;
  email: string;
  notes: string;
  refs: RefItem[];
  bookingRef: string | null;
}

function freshDraft(): Draft {
  return {
    draftId: crypto.randomUUID(),
    step: 1,
    categoryId: null,
    packageId: null,
    date: null,
    name: '',
    phone: '',
    email: '',
    notes: '',
    refs: [],
    bookingRef: null,
  };
}

function loadDraft(): Draft {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshDraft();
    const parsed = JSON.parse(raw) as Partial<Draft>;
    return { ...freshDraft(), ...parsed, refs: (parsed.refs ?? []).map((r) => ({ ...r, preview: undefined })) };
  } catch {
    return freshDraft();
  }
}

export default function BookingWizard({
  catalog,
  prefill,
  paystackLive,
}: {
  catalog: CatalogCategory[];
  prefill: { categorySlug?: string; packageId?: string };
  paystackLive: boolean;
}) {
  const router = useRouter();
  const [hydrated, setHydrated] = useState(false);
  const [draft, setDraft] = useState<Draft>(freshDraft);
  const [terms, setTerms] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [payState, setPayState] = useState<'idle' | 'working' | 'demo' | 'error'>('idle');
  const [payError, setPayError] = useState('');
  const payLock = useRef(false);

  useEffect(() => {
    let d = loadDraft();
    const cat = prefill.categorySlug ? catalog.find((c) => c.slug === prefill.categorySlug) : undefined;
    const pkg = prefill.packageId
      ? catalog.flatMap((c) => c.packages.map((p) => ({ c, p }))).find(({ p }) => p.id === prefill.packageId)
      : undefined;
    if (pkg) {
      d = { ...d, categoryId: pkg.c.id, packageId: pkg.p.id, step: Math.max(3, Math.min(d.step, 3)), bookingRef: null };
    } else if (cat) {
      const keepPkg = d.categoryId === cat.id;
      d = { ...d, categoryId: cat.id, packageId: keepPkg ? d.packageId : null, step: 2, bookingRef: null };
    }
    if (d.date && d.date < todayISO()) d = { ...d, date: null, step: Math.min(d.step, 3) };
    setDraft(d);
    setHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...draft, refs: draft.refs.map(({ preview: _p, ...r }) => r) }));
    } catch {
      // storage full or unavailable; the wizard still works in-memory
    }
  }, [draft, hydrated]);

  const category = useMemo(() => catalog.find((c) => c.id === draft.categoryId) ?? null, [catalog, draft.categoryId]);
  const pkg = useMemo(() => category?.packages.find((p) => p.id === draft.packageId) ?? null, [category, draft.packageId]);

  const set = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));

  function validateDetails(): boolean {
    const errors: Record<string, string> = {};
    if (draft.name.trim().length < 2) errors.name = 'Please enter your full name.';
    if (!/^[+\d][\d\s-]{6,19}$/.test(draft.phone.trim())) errors.phone = 'Enter a valid phone / WhatsApp number.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) errors.email = 'Enter a valid email address.';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  function next() {
    if (draft.step === 4 && !validateDetails()) return;
    set({ step: Math.min(5, draft.step + 1) });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function back() {
    set({ step: Math.max(1, draft.step - 1) });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const canContinue =
    (draft.step === 1 && !!category) ||
    (draft.step === 2 && !!pkg) ||
    (draft.step === 3 && !!draft.date) ||
    draft.step === 4;

  async function pay() {
    if (!terms || !pkg || !category || !draft.date || payLock.current) return;
    payLock.current = true;
    setPayState('working');
    setPayError('');
    try {
      let reference = draft.bookingRef;
      if (!reference) {
        const res = await fetch('/api/bookings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            category_id: category.id,
            package_id: pkg.id,
            client_name: draft.name.trim(),
            phone: draft.phone.trim(),
            email: draft.email.trim(),
            notes: draft.notes.trim(),
            shoot_date: draft.date,
            terms_accepted: true,
            reference_paths: draft.refs.map((r) => r.path),
          }),
        });
        const json = await res.json();
        if (!res.ok) {
          if (String(json.error).includes('date')) set({ date: null, step: 3 });
          throw new Error(json.error || 'Could not create booking.');
        }
        reference = json.reference as string;
        set({ bookingRef: reference });
      }
      const initRes = await fetch('/api/payments/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reference }),
      });
      const init = await initRes.json();
      if (!initRes.ok) throw new Error(init.error || 'Payment initialization failed.');
      if (init.demo) {
        setPayState('demo');
        payLock.current = false;
      } else {
        window.location.assign(init.authorization_url);
      }
    } catch (err) {
      setPayState('error');
      setPayError(err instanceof Error ? err.message : 'Payment failed.');
      payLock.current = false;
    }
  }

  async function demoConfirm() {
    if (payLock.current || !draft.bookingRef) return;
    payLock.current = true;
    setPayState('working');
    try {
      const res = await fetch('/api/payments/demo-confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reference: draft.bookingRef }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Demo payment failed.');
      localStorage.removeItem(STORAGE_KEY);
      router.push(`/book/confirmed?reference=${draft.bookingRef}`);
    } catch (err) {
      setPayState('error');
      setPayError(err instanceof Error ? err.message : 'Demo payment failed.');
      payLock.current = false;
    }
  }

  if (!hydrated) {
    return (
      <div className="flex min-h-[400px] items-center justify-center text-muted-dark">
        <IconSpinner className="h-6 w-6" />
      </div>
    );
  }

  const total = pkg?.price_ngn ?? 0;
  const deposit = Math.round(total * 0.7);
  const balance = total - deposit;

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-gutter-xl">
      {/* Progress */}
      <div>
        <div className="flex items-center justify-between md:hidden">
          <p className="font-label text-label-sm uppercase text-champagne">
            Step {draft.step} of 5 · {STEPS[draft.step - 1]}
          </p>
          <p className="font-mono text-mono-sm tabular-nums text-muted-dark">{draft.step * 20}%</p>
        </div>
        <div className="mt-gutter-sm h-1 w-full overflow-hidden rounded-full bg-outline-dark md:hidden">
          <div className="h-full bg-champagne transition-all duration-state-change" style={{ width: `${draft.step * 20}%` }} />
        </div>
        <ol className="hidden items-center gap-gutter-sm md:flex">
          {STEPS.map((label, i) => {
            const n = i + 1;
            const done = n < draft.step;
            const current = n === draft.step;
            return (
              <li key={label} className="flex flex-1 items-center gap-gutter-sm">
                <button
                  type="button"
                  disabled={n >= draft.step}
                  onClick={() => set({ step: n })}
                  className={`inline-flex items-center gap-gutter-sm font-label text-label-sm uppercase transition-colors ${
                    current ? 'text-champagne' : done ? 'cursor-pointer text-on-charcoal hover:text-champagne' : 'text-muted-dark'
                  }`}
                >
                  <span
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-full border font-mono text-mono-sm tabular-nums ${
                      current
                        ? 'border-champagne bg-champagne text-on-champagne'
                        : done
                          ? 'border-champagne text-champagne'
                          : 'border-outline-dark text-muted-dark'
                    }`}
                  >
                    {done ? <IconCheck className="h-4 w-4" /> : n}
                  </span>
                  {label}
                </button>
                {n < 5 && <span className={`h-px flex-1 ${done ? 'bg-champagne' : 'bg-outline-dark'}`} />}
              </li>
            );
          })}
        </ol>
      </div>

      {/* Step 1: Category */}
      {draft.step === 1 && (
        <section className="animate-fade-in">
          <h2 className="font-headline text-headline-lg-mobile uppercase md:text-headline-md">Select Photography Category</h2>
          <p className="mt-gutter-sm font-body text-body-md text-muted-dark">What are we celebrating or capturing?</p>
          <div className="mt-gutter-lg grid grid-cols-1 gap-gutter-md sm:grid-cols-2 lg:grid-cols-3">
            {catalog.map((c) => {
              const selected = c.id === draft.categoryId;
              const from = c.packages.length ? Math.min(...c.packages.map((p) => p.price_ngn)) : 0;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => set({ categoryId: c.id, packageId: c.id === draft.categoryId ? draft.packageId : null, bookingRef: null })}
                  aria-pressed={selected}
                  className={`group cursor-pointer touch-manipulation select-none overflow-hidden rounded-sm border text-left transition-colors duration-state-change ${
                    selected ? 'border-champagne bg-charcoal-elevated ring-1 ring-champagne' : 'border-outline-dark bg-charcoal-elevated hover:border-champagne/60'
                  }`}
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden bg-obsidian">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={mediaUrl(c.cover_image)} alt={c.name} loading="lazy" className="h-full w-full object-cover object-top transition-transform duration-image-hover group-hover:scale-[1.03]" />
                    {selected && (
                      <span className="absolute right-gutter-sm top-gutter-sm inline-flex h-8 w-8 items-center justify-center rounded-full bg-champagne text-on-champagne">
                        <IconCheck className="h-4 w-4" />
                      </span>
                    )}
                  </div>
                  <div className="p-gutter-md">
                    <h3 className="font-headline text-title-md uppercase">{c.name}</h3>
                    <p className="mt-1 font-body text-body-md text-muted-dark">{c.tagline}</p>
                    <p className="mt-gutter-sm font-body text-body-md tabular-nums text-champagne">from {formatNaira(from)}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Step 2: Package */}
      {draft.step === 2 && category && (
        <section className="animate-fade-in">
          <h2 className="font-headline text-headline-lg-mobile uppercase md:text-headline-md">Choose Your Package</h2>
          <p className="mt-gutter-sm font-body text-body-md text-muted-dark">{category.name} · all prices in ₦</p>
          <div className="mt-gutter-lg flex flex-col gap-gutter-md">
            {category.packages.map((p) => {
              const selected = p.id === draft.packageId;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => set({ packageId: p.id, bookingRef: null })}
                  aria-pressed={selected}
                  className={`flex cursor-pointer touch-manipulation select-none items-center gap-gutter-md rounded-sm border p-gutter-md text-left transition-colors duration-state-change md:p-gutter-lg ${
                    selected ? 'border-champagne bg-charcoal-elevated ring-1 ring-champagne' : 'border-outline-dark bg-charcoal-elevated hover:border-champagne/60'
                  }`}
                >
                  <span className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${selected ? 'border-champagne bg-champagne text-on-champagne' : 'border-outline-dark'}`}>
                    {selected && <IconCheck className="h-4 w-4" />}
                  </span>
                  <div className="relative hidden h-24 w-20 shrink-0 overflow-hidden rounded-sm sm:block">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={mediaUrl(p.image ?? category.cover_image)} alt="" className="h-full w-full object-cover object-top" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-headline text-title-md uppercase">{p.name}</h3>
                    <div className="mt-gutter-xs flex flex-wrap gap-gutter-sm font-body text-body-md text-muted-dark">
                      <span className="inline-flex items-center gap-gutter-xs"><IconCamera className="h-3.5 w-3.5 text-champagne" /> {p.outfit_count} outfit{p.outfit_count > 1 ? 's' : ''}</span>
                      <span className="inline-flex items-center gap-gutter-xs"><IconImage className="h-3.5 w-3.5 text-champagne" /> {p.edited_images} edited images</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-headline text-title-lg font-semibold tabular-nums text-champagne">{formatNaira(p.price_ngn)}</p>
                    <p className="font-body text-body-md tabular-nums text-muted-dark">{formatNaira(Math.round(p.price_ngn * 0.7))} deposit</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Step 3: Date */}
      {draft.step === 3 && (
        <section className="animate-fade-in">
          <h2 className="font-headline text-headline-lg-mobile uppercase md:text-headline-md">Pick Your Preferred Date</h2>
          <p className="mt-gutter-sm font-body text-body-md text-muted-dark">
            Booked and studio-blocked dates are disabled. Your date is only locked after the 70% deposit verifies.
          </p>
          <div className="mt-gutter-lg grid grid-cols-1 gap-gutter-lg lg:grid-cols-2">
            <Calendar value={draft.date} onSelect={(date) => set({ date, bookingRef: null })} />
            <div className="flex flex-col gap-gutter-md rounded-sm border border-outline-dark bg-charcoal-elevated p-gutter-lg">
              <IconCalendar className="h-7 w-7 text-champagne" />
              {draft.date ? (
                <>
                  <p className="font-label text-label-sm uppercase text-muted-dark">Selected date</p>
                  <p className="font-headline text-headline-md text-on-charcoal">
                    {new Date(`${draft.date}T12:00:00`).toLocaleDateString('en-NG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                  </p>
                  <p className="font-body text-body-md text-muted-dark">
                    Sessions run Mon–Sat, 9:00 AM – 6:00 PM. The studio will confirm your exact arrival time by WhatsApp after your deposit.
                  </p>
                </>
              ) : (
                <p className="font-body text-body-lg text-muted-dark">
                  Tap an open day on the calendar to select it. One confirmed shoot per day — once a date is paid for, it disappears from the calendar.
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Step 4: Details */}
      {draft.step === 4 && (
        <section className="animate-fade-in">
          <h2 className="font-headline text-headline-lg-mobile uppercase md:text-headline-md">Your Details</h2>
          <p className="mt-gutter-sm font-body text-body-md text-muted-dark">We&apos;ll confirm your session by WhatsApp and email.</p>
          <div className="mt-gutter-lg grid grid-cols-1 gap-gutter-lg lg:grid-cols-2">
            <div className="flex flex-col gap-gutter-lg rounded-sm border border-outline-dark bg-charcoal-elevated p-gutter-lg">
              <label className="flex flex-col gap-gutter-xs">
                <span className="field-label text-on-charcoal">Full Name *</span>
                <input type="text" value={draft.name} onChange={(e) => set({ name: e.target.value })} placeholder="e.g. Amaka Okafor" className="input-dark" autoComplete="name" />
                {fieldErrors.name && <span className="font-body text-body-md text-error">{fieldErrors.name}</span>}
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="field-label text-on-charcoal">Phone / WhatsApp *</span>
                <input type="tel" value={draft.phone} onChange={(e) => set({ phone: e.target.value })} placeholder="Your phone / WhatsApp number" className="input-dark" autoComplete="tel" />
                {fieldErrors.phone && <span className="font-body text-body-md text-error">{fieldErrors.phone}</span>}
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="field-label text-on-charcoal">Email Address *</span>
                <input type="email" value={draft.email} onChange={(e) => set({ email: e.target.value })} placeholder="you@example.com" className="input-dark" autoComplete="email" />
                {fieldErrors.email && <span className="font-body text-body-md text-error">{fieldErrors.email}</span>}
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="field-label text-on-charcoal">Notes (optional)</span>
                <textarea rows={4} value={draft.notes} onChange={(e) => set({ notes: e.target.value })} placeholder="Occasion, styling ideas, preferred arrival time, privacy requests…" className="input-dark resize-y" />
              </label>
            </div>
            <div className="flex flex-col gap-gutter-md">
              <p className="field-label text-on-charcoal">Reference Images (optional)</p>
              <p className="font-body text-body-md text-muted-dark">
                Share mood, styling or posing inspiration. Visible only to the studio team.
              </p>
              <ReferenceDropzone draftId={draft.draftId} items={draft.refs} onChange={(refs) => set({ refs })} />
            </div>
          </div>
        </section>
      )}

      {/* Step 5: Checkout */}
      {draft.step === 5 && category && pkg && draft.date && (
        <section className="animate-fade-in">
          <h2 className="font-headline text-headline-lg-mobile uppercase md:text-headline-md">Checkout Summary</h2>
          <div className="mt-gutter-lg grid grid-cols-1 gap-gutter-lg lg:grid-cols-5">
            <div className="flex flex-col gap-gutter-md rounded-sm border border-outline-dark bg-charcoal-elevated p-gutter-lg lg:col-span-3">
              <div className="flex gap-gutter-md">
                <div className="relative h-32 w-24 shrink-0 overflow-hidden rounded-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={mediaUrl(pkg.image ?? category.cover_image)} alt="" className="h-full w-full object-cover object-top" />
                </div>
                <div>
                  <p className="font-label text-label-sm uppercase text-champagne">{category.name}</p>
                  <h3 className="mt-gutter-xs font-headline text-title-lg uppercase">{pkg.name}</h3>
                  <p className="mt-gutter-xs font-body text-body-md text-muted-dark">
                    {pkg.outfit_count} outfit{pkg.outfit_count > 1 ? 's' : ''} · {pkg.edited_images} edited images
                  </p>
                </div>
              </div>
              <dl className="flex flex-col gap-gutter-sm border-t border-outline-dark pt-gutter-md font-body text-body-md">
                <div className="flex justify-between"><dt className="text-muted-dark">Shoot date</dt><dd className="tabular-nums">{new Date(`${draft.date}T12:00:00`).toLocaleDateString('en-NG', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-dark">Client</dt><dd>{draft.name}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-dark">WhatsApp</dt><dd className="tabular-nums">{draft.phone}</dd></div>
                <div className="flex justify-between gap-gutter-md"><dt className="text-muted-dark">Email</dt><dd className="truncate">{draft.email}</dd></div>
                {draft.refs.length > 0 && (
                  <div className="flex justify-between"><dt className="text-muted-dark">Reference images</dt><dd>{draft.refs.length} attached</dd></div>
                )}
                {draft.notes && <div className="flex justify-between gap-gutter-md"><dt className="shrink-0 text-muted-dark">Notes</dt><dd className="text-right">{draft.notes}</dd></div>}
              </dl>
              <button type="button" onClick={() => set({ step: 4 })} className="self-start font-label text-label-sm uppercase text-champagne underline-offset-4 hover:underline">
                Edit details
              </button>
            </div>

            <div className="flex flex-col gap-gutter-md rounded-sm border border-champagne/40 bg-charcoal-elevated p-gutter-lg lg:col-span-2">
              <p className="eyebrow text-champagne">Payment Breakdown</p>
              <dl className="flex flex-col gap-gutter-sm font-body text-body-lg">
                <div className="flex justify-between"><dt className="text-muted-dark">Total package</dt><dd className="tabular-nums">{formatNaira(total)}</dd></div>
                <div className="flex justify-between border-t border-outline-dark pt-gutter-sm">
                  <dt className="font-semibold text-on-charcoal">70% deposit (due now)</dt>
                  <dd className="font-headline text-title-lg font-semibold tabular-nums text-champagne">{formatNaira(deposit)}</dd>
                </div>
                <div className="flex justify-between"><dt className="text-muted-dark">30% balance (shoot day)</dt><dd className="tabular-nums text-muted-dark">{formatNaira(balance)}</dd></div>
              </dl>

              <label className="mt-gutter-sm flex cursor-pointer touch-manipulation select-none items-start gap-gutter-sm rounded-sm border border-outline-dark bg-obsidian p-gutter-md">
                <input
                  type="checkbox"
                  checked={terms}
                  onChange={(e) => setTerms(e.target.checked)}
                  className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-[#C6A77D]"
                />
                <span className="font-body text-body-md text-on-charcoal">
                  I accept the{' '}
                  <Link href="/terms" target="_blank" className="text-champagne underline underline-offset-4">Booking Terms &amp; Conditions</Link>{' '}
                  and understand that the 70% deposit is <strong>strictly non-refundable after payment</strong>.
                </span>
              </label>

              {payError && <p className="font-body text-body-md text-error">{payError}</p>}

              <button type="button" disabled={!terms || payState === 'working'} onClick={pay} className="btn-primary w-full">
                {payState === 'working' ? (
                  <><IconSpinner className="h-4 w-4" /> Processing…</>
                ) : (
                  <><IconLock className="h-4 w-4" /> Pay {formatNaira(deposit)} Deposit</>
                )}
              </button>
              <p className="text-center font-body text-body-md text-muted-dark">
                {paystackLive
                  ? 'Secured by Paystack · cards, bank transfer & USSD in ₦'
                  : 'Demo mode · Paystack keys not configured, checkout is simulated'}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Nav buttons */}
      {draft.step < 5 && (
        <div className="flex items-center justify-between border-t border-outline-dark pt-gutter-lg">
          {draft.step > 1 ? (
            <button type="button" onClick={back} className="btn-outline-dark !py-gutter-sm">
              <IconArrowLeft className="h-4 w-4" /> Back
            </button>
          ) : (
            <Link href="/packages" className="font-label text-label-sm uppercase text-muted-dark underline-offset-4 hover:text-champagne hover:underline">
              Browse packages first
            </Link>
          )}
          <button type="button" disabled={!canContinue} onClick={next} className="btn-primary !py-gutter-sm">
            Continue <IconArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
      {draft.step === 5 && (
        <div className="border-t border-outline-dark pt-gutter-lg">
          <button type="button" onClick={back} className="btn-outline-dark !py-gutter-sm">
            <IconArrowLeft className="h-4 w-4" /> Back to Details
          </button>
        </div>
      )}

      {/* Demo checkout modal */}
      {payState === 'demo' && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-obsidian/80 p-gutter-md backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Demo checkout">
          <div className="w-full max-w-md animate-fade-up rounded-sm border border-champagne/40 bg-charcoal-elevated p-gutter-xl">
            <p className="eyebrow text-champagne">Demo Checkout</p>
            <h3 className="mt-gutter-sm font-headline text-title-lg uppercase">Simulated Paystack Payment</h3>
            <p className="mt-gutter-md font-body text-body-md text-muted-dark">
              Paystack keys are not configured, so no real charge occurs. Simulating success verifies the booking server-side and locks your date exactly like a live payment.
            </p>
            <dl className="mt-gutter-lg flex flex-col gap-gutter-sm border-y border-outline-dark py-gutter-md font-body text-body-md">
              <div className="flex justify-between"><dt className="text-muted-dark">Booking</dt><dd className="font-mono text-mono-sm">{draft.bookingRef}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-dark">Amount</dt><dd className="font-semibold tabular-nums text-champagne">{formatNaira(deposit)}</dd></div>
            </dl>
            <div className="mt-gutter-lg flex flex-col gap-gutter-sm">
              <button type="button" onClick={demoConfirm} className="btn-primary w-full">
                Simulate Successful Payment
              </button>
              <button type="button" onClick={() => setPayState('idle')} className="btn-outline-dark w-full !py-gutter-sm">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}