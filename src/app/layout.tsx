import type { Metadata, Viewport } from 'next';
import { Montserrat, Plus_Jakarta_Sans } from 'next/font/google';
import SiteChrome from '@/components/SiteChrome';
import { getSiteContent } from '@/lib/data';
import './globals.css';

export const dynamic = 'force-dynamic';

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-montserrat',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Williams Photography — Luxury Editorial Portrait Studio, Port Harcourt',
    template: '%s — Williams Photography',
  },
  description:
    'Minimalist gallery portraiture and luxury editorial photography in Port Harcourt, Rivers State. Birthdays, prewedding, convocation, kiddies and lifestyle sessions. Book online with a 70% deposit.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0A0A0A',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { contact } = await getSiteContent();
  return (
    <html lang="en" className={`${montserrat.variable} ${jakarta.variable}`}>
      <body className="flex min-h-screen flex-col bg-obsidian font-body text-on-obsidian antialiased">
        <SiteChrome contact={contact}>{children}</SiteChrome>
      </body>
    </html>
  );
}