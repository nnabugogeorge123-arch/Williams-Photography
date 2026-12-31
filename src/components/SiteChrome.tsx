'use client';

import { usePathname } from 'next/navigation';
import Header from './Header';
import Footer from './Footer';
import type { ContactContent } from '@/lib/types';

export default function SiteChrome({
  contact,
  children,
}: {
  contact: ContactContent;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  if (pathname.startsWith('/admin')) {
    return <main className="flex-1">{children}</main>;
  }
  return (
    <>
      <Header contact={contact} />
      <main className="flex-1">{children}</main>
      <Footer contact={contact} />
    </>
  );
}