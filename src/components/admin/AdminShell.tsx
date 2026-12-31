'use client';

import { useEffect, useState } from 'react';
import {
  IconCalendar,
  IconCheck,
  IconClose,
  IconExternal,
  IconGrid,
  IconImage,
  IconLogout,
  IconMail,
  IconMenu,
  IconPin,
  IconTag,
} from '../Icons';

export const ADMIN_SECTIONS = [
  { id: 'overview', label: 'Overview', icon: IconGrid },
  { id: 'hero', label: 'Hero & Media', icon: IconImage },
  { id: 'services', label: 'Service Cards & Pricing', icon: IconTag },
  { id: 'bookings', label: 'Bookings & References', icon: IconCheck },
  { id: 'calendar', label: 'Blocked Dates', icon: IconCalendar },
  { id: 'inquiries', label: 'Inquiries', icon: IconMail },
  { id: 'site', label: 'About & Contact', icon: IconPin },
] as const;

export type SectionId = (typeof ADMIN_SECTIONS)[number]['id'];

export default function AdminShell({
  section,
  onSelect,
  onLogout,
  pendingBookings,
  children,
}: {
  section: SectionId;
  onSelect: (id: SectionId) => void;
  onLogout: () => void;
  pendingBookings: number;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const current = ADMIN_SECTIONS.find((s) => s.id === section);

  const nav = (animate: boolean) => (
    <nav aria-label="Admin sections" className="flex flex-col gap-gutter-xs">
      {ADMIN_SECTIONS.map((s, i) => {
        const Icon = s.icon;
        const active = s.id === section;
        return (
          <button
            key={s.id}
            type="button"
            aria-current={active ? 'page' : undefined}
            onClick={() => {
              onSelect(s.id);
              setOpen(false);
            }}
            style={animate && open ? { animationDelay: `${80 + i * 50}ms` } : undefined}
            className={`flex cursor-pointer touch-manipulation select-none items-center gap-gutter-md rounded-sm border-l-2 px-gutter-md py-gutter-md text-left font-label text-label-sm uppercase transition-colors duration-state-change ${
              animate && open ? 'animate-fade-up' : ''
            } ${
              active
                ? 'border-champagne bg-champagne/10 text-champagne'
                : 'border-transparent text-muted-dark hover:bg-charcoal-elevated hover:text-on-obsidian'
            }`}
          >
            <Icon className="h-5 w-5 shrink-0" />
            <span className="flex-1">{s.label}</span>
            {s.id === 'bookings' && pendingBookings > 0 && (
              <span className="rounded-full bg-champagne px-1.5 py-0.5 text-[10px] tabular-nums text-on-champagne">
                {pendingBookings}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );

  const footerActions = (
    <div className="flex flex-col gap-gutter-xs border-t border-outline-dark pt-gutter-md">
      <a
        href="/"
        target="_blank"
        rel="noopener noreferrer"
        className="flex cursor-pointer touch-manipulation select-none items-center gap-gutter-md rounded-sm px-gutter-md py-gutter-md font-label text-label-sm uppercase text-muted-dark transition-colors hover:bg-charcoal-elevated hover:text-champagne"
      >
        <IconExternal className="h-5 w-5 shrink-0" /> View Live Site
      </a>
      <button
        type="button"
        onClick={onLogout}
        className="flex cursor-pointer touch-manipulation select-none items-center gap-gutter-md rounded-sm px-gutter-md py-gutter-md text-left font-label text-label-sm uppercase text-muted-dark transition-colors hover:bg-error/10 hover:text-error"
      >
        <IconLogout className="h-5 w-5 shrink-0" /> Sign Out
      </button>
    </div>
  );

  const brand = (
    <div className="flex flex-col gap-gutter-xs">
      <span className="font-headline text-[13px] font-semibold uppercase tracking-[0.22em] text-on-obsidian">
        Williams<span className="text-champagne"> Photography</span>
      </span>
      <span className="font-label text-label-sm uppercase text-champagne">Studio CMS</span>
    </div>
  );

  return (
    <div className="min-h-screen bg-alabaster text-on-alabaster">
      {/* Desktop fixed sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-outline-dark bg-obsidian px-gutter-md py-gutter-lg lg:flex">
        <div className="px-gutter-md pb-gutter-lg">{brand}</div>
        <div className="flex-1 overflow-y-auto">{nav(false)}</div>
        {footerActions}
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-50 flex h-16 items-center justify-between gap-gutter-md border-b border-outline-dark bg-obsidian px-gutter-md text-on-obsidian lg:hidden">
        <button
          type="button"
          aria-label={open ? 'Close admin menu' : 'Open admin menu'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="inline-flex h-11 w-11 cursor-pointer touch-manipulation select-none items-center justify-center rounded-sm border border-outline-dark text-on-obsidian transition-colors hover:border-champagne"
        >
          {open ? <IconClose /> : <IconMenu />}
        </button>
        <span className="font-headline text-[12px] font-semibold uppercase tracking-[0.22em]">
          Williams<span className="text-champagne"> CMS</span>
        </span>
        <span className="max-w-[40vw] truncate font-label text-label-sm uppercase text-champagne">
          {current?.label}
        </span>
      </header>

      {/* Mobile admin drawer — admin features only */}
      <div
        aria-hidden={!open}
        onClick={() => setOpen(false)}
        className={`fixed inset-0 z-[60] bg-obsidian/70 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Admin menu"
        aria-hidden={!open}
        inert={!open}
        className={`fixed bottom-0 left-0 top-0 z-[70] flex w-[300px] max-w-[85vw] flex-col border-r border-outline-dark bg-obsidian px-gutter-md py-gutter-lg transition-transform duration-300 ease-state-change lg:hidden ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-gutter-md pb-gutter-lg">
          {brand}
          <button
            type="button"
            aria-label="Close admin menu"
            onClick={() => setOpen(false)}
            className="inline-flex h-11 w-11 cursor-pointer touch-manipulation select-none items-center justify-center rounded-sm border border-outline-dark text-on-obsidian transition-colors hover:border-champagne"
          >
            <IconClose />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">{nav(true)}</div>
        {footerActions}
      </div>

      {/* Content */}
      <div className="lg:pl-64">
        <div className="mx-auto flex max-w-6xl flex-col gap-gutter-xl px-gutter-md py-gutter-lg md:px-gutter-xl md:py-gutter-xl">
          {children}
        </div>
      </div>
    </div>
  );
}