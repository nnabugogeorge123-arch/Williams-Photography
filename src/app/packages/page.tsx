import type { Metadata } from 'next';
import Link from 'next/link';
import PackagesGrid from '@/components/PackagesGrid';
import { IconArrowRight } from '@/components/Icons';
import { getCatalog } from '@/lib/data';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Pricing & Packages',
  description:
    'Transparent Nigerian Naira pricing for indoor, outdoor, prewedding, convocation, kiddies and lifestyle photography packages at Williams Photography, Port Harcourt.',
};

export default async function PackagesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const [catalog, params] = await Promise.all([getCatalog(), searchParams]);

  return (
    <div className="bg-charcoal py-section-lg text-on-charcoal">
      <div className="mx-auto flex max-w-7xl flex-col gap-gutter-xl px-gutter-md md:px-gutter-xl">
        <div className="flex flex-col justify-between gap-gutter-lg md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="eyebrow text-champagne">Pricing &amp; Packages</p>
            <h1 className="mt-gutter-sm font-headline text-headline-lg-mobile uppercase md:text-headline-lg">
              Curated Studio &amp; Outdoor Sessions
            </h1>
            <p className="mt-gutter-md font-body text-body-lg text-muted-dark">
              Every package lists its outfit count, edited image count and full price in ₦. A 70%
              deposit locks your date; the 30% balance is due on shoot day.
            </p>
          </div>
          <Link href="/book" className="btn-primary shrink-0">
            Book a Session <IconArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <PackagesGrid catalog={catalog} initialCategory={params.category} />

        <div className="rounded-sm border border-champagne/30 bg-charcoal-elevated p-gutter-lg font-body text-body-md text-muted-dark">
          <strong className="text-champagne">Deposit policy:</strong> the 70% deposit is strictly
          non-refundable after payment. See the{' '}
          <Link href="/terms" className="text-champagne underline underline-offset-4 hover:text-on-charcoal">
            Booking Terms &amp; Conditions
          </Link>{' '}
          for rescheduling and delivery details.
        </div>
      </div>
    </div>
  );
}