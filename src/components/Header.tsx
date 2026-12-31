'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { IconClose, IconMenu } from './Icons';
import type { ContactContent } from '@/lib/types';

const links = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/packages', label: 'Pricing & Packages' },
  { href: '/contact', label: 'Contact' },
  { href: '/terms', label: 'Terms' },
];

export default function Header({ contact }: { contact: ContactContent }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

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

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-outline-dark bg-obsidian/95 text-on-obsidian backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-gutter-md px-gutter-md md:h-20 md:px-gutter-xl">
        <Link
          href="/"
          className="font-headline text-[15px] font-semibold uppercase tracking-[0.22em] text-on-obsidian md:text-title-lg"
        >
          Williams<span className="text-champagne"> Photography</span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-gutter-xl lg:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`font-label text-label-sm uppercase transition-colors duration-state-change ${
                isActive(l.href) ? 'text-champagne' : 'text-muted-dark hover:text-on-obsidian'
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-gutter-sm">
          <Link href="/book" className="btn-primary hidden !px-gutter-lg !py-gutter-sm sm:inline-flex">
            Book a Session
          </Link>
          <button
            type="button"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-11 w-11 cursor-pointer touch-manipulation select-none items-center justify-center rounded-sm border border-outline-dark text-on-obsidian transition-colors hover:border-champagne lg:hidden"
          >
            {open ? <IconClose /> : <IconMenu />}
          </button>
        </div>
      </div>
      </header>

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
        aria-label="Site menu"
        aria-hidden={!open}
        inert={!open}
        className={`fixed bottom-0 left-0 top-0 z-[70] flex w-[320px] max-w-[85vw] flex-col border-r border-outline-dark bg-charcoal transition-transform duration-300 ease-state-change lg:hidden ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-outline-dark px-gutter-lg">
          <Link
            href="/"
            className="font-headline text-[13px] font-semibold uppercase tracking-[0.22em] text-on-obsidian"
          >
            Williams<span className="text-champagne"> Photography</span>
          </Link>
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="inline-flex h-11 w-11 cursor-pointer touch-manipulation select-none items-center justify-center rounded-sm border border-outline-dark text-on-obsidian transition-colors hover:border-champagne"
          >
            <IconClose />
          </button>
        </div>
        <div className="flex flex-1 flex-col overflow-y-auto px-gutter-lg pb-gutter-xl pt-gutter-md">
          <nav aria-label="Mobile" className="flex flex-col divide-y divide-outline-dark">
            {links.map((l, i) => (
              <Link
                key={l.href}
                href={l.href}
                style={open ? { animationDelay: `${100 + i * 60}ms` } : undefined}
                className={`py-gutter-lg font-headline text-title-lg uppercase ${open ? 'animate-fade-up' : ''} ${
                  isActive(l.href) ? 'text-champagne' : 'text-on-obsidian'
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <Link
            href="/book"
            className={`btn-primary mt-gutter-lg w-full ${open ? 'animate-fade-up' : ''}`}
            style={open ? { animationDelay: '420ms' } : undefined}
          >
            Book a Session
          </Link>
          <p className="mt-auto pt-gutter-lg font-body text-body-md text-muted-dark">
            {contact.location}
            <span className="mt-gutter-xs block">{contact.note}</span>
          </p>
        </div>
      </div>
    </>
  );
}