import Link from 'next/link';
import {
  instagramUrl,
  studioAddress,
  studioBookingNote,
  studioPhone,
  studioPhoneHref,
  tiktokUrl,
  whatsappNumber,
} from '@/lib/config';
import { IconInstagram, IconPhone, IconTikTok, IconWhatsApp } from './Icons';

export default function Footer() {
  return (
    <footer className="border-t border-outline-dark bg-obsidian py-section text-on-obsidian">
      <div className="mx-auto flex max-w-7xl flex-col gap-gutter-xl px-gutter-md md:px-gutter-xl">
        <div className="flex flex-col justify-between gap-gutter-lg md:flex-row md:items-start">
          <div className="flex max-w-md flex-col gap-gutter-sm">
            <Link href="/" className="font-headline text-title-lg uppercase tracking-[0.22em]">
              Williams<span className="text-champagne"> Photography</span>
            </Link>
            <p className="font-body text-body-md text-muted-dark">
              {studioAddress} · Editorial Portraits &amp; Film
            </p>
            <p className="font-body text-body-md text-muted-dark">{studioBookingNote}</p>
            <p className="font-body text-body-md text-muted-dark">
              A 70% deposit secures every studio date. Balance is due on shoot day.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-gutter-xl sm:grid-cols-3">
            <div className="flex flex-col gap-gutter-sm">
              <span className="eyebrow text-champagne">Studio</span>
              <Link href="/about" className="font-label text-label-sm uppercase text-muted-dark transition-colors hover:text-on-obsidian">About</Link>
              <Link href="/packages" className="font-label text-label-sm uppercase text-muted-dark transition-colors hover:text-on-obsidian">Packages</Link>
              <Link href="/book" className="font-label text-label-sm uppercase text-muted-dark transition-colors hover:text-on-obsidian">Book a Session</Link>
            </div>
            <div className="flex flex-col gap-gutter-sm">
              <span className="eyebrow text-champagne">Client Care</span>
              <Link href="/contact" className="font-label text-label-sm uppercase text-muted-dark transition-colors hover:text-on-obsidian">Contact</Link>
              <Link href="/terms" className="font-label text-label-sm uppercase text-muted-dark transition-colors hover:text-on-obsidian">Terms &amp; Conditions</Link>
              <Link href="/admin" className="font-label text-label-sm uppercase text-muted-dark transition-colors hover:text-champagne">Admin CMS</Link>
            </div>
            <div className="flex flex-col gap-gutter-sm">
              <span className="eyebrow text-champagne">Connect</span>
              <a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-gutter-sm font-label text-label-sm uppercase text-muted-dark transition-colors hover:text-on-obsidian"
              >
                <IconWhatsApp className="h-4 w-4" /> WhatsApp
              </a>
              <a
                href={studioPhoneHref}
                className="inline-flex items-center gap-gutter-sm font-label text-label-sm uppercase text-muted-dark transition-colors hover:text-on-obsidian"
              >
                <IconPhone className="h-4 w-4" /> {studioPhone}
              </a>
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-gutter-sm font-label text-label-sm uppercase text-muted-dark transition-colors hover:text-on-obsidian"
              >
                <IconInstagram className="h-4 w-4" /> Instagram
              </a>
              <a
                href={tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-gutter-sm font-label text-label-sm uppercase text-muted-dark transition-colors hover:text-on-obsidian"
              >
                <IconTikTok className="h-4 w-4" /> TikTok
              </a>
            </div>
          </div>
        </div>
        <div className="flex flex-col justify-between gap-gutter-sm border-t border-outline-dark pt-gutter-lg sm:flex-row">
          <p className="font-body text-body-md text-muted-dark">
            © {new Date().getFullYear()} Williams Photography. All frames reserved.
          </p>
          <p className="font-label text-label-sm uppercase text-muted-dark">Port Harcourt · Nigeria</p>
        </div>
      </div>
    </footer>
  );
}