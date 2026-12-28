import type { Metadata } from 'next';
import BookingWizard from '@/components/booking/BookingWizard';
import { getCatalog } from '@/lib/data';
import { isPaystackConfigured } from '@/lib/config';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Book a Session',
  description:
    'Book your Williams Photography session in five steps: category, package, date, details and a secure 70% deposit checkout in Nigerian Naira.',
};

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; package?: string }>;
}) {
  const [catalog, params] = await Promise.all([getCatalog(), searchParams]);

  return (
    <div className="bg-charcoal py-section text-on-charcoal">
      <div className="mx-auto max-w-7xl px-gutter-md md:px-gutter-xl">
        <div className="mb-gutter-xl max-w-2xl">
          <p className="eyebrow text-champagne">Book a Session</p>
          <h1 className="mt-gutter-sm font-headline text-headline-lg-mobile uppercase md:text-headline-lg">
            Reserve Your Studio Date
          </h1>
          <p className="mt-gutter-md font-body text-body-lg text-muted-dark">
            Five quick steps. Your progress is saved on this device, so you can safely leave and
            come back.
          </p>
        </div>
        {catalog.length === 0 ? (
          <p className="rounded-sm border border-outline-dark bg-charcoal-elevated p-gutter-xl font-body text-body-lg text-muted-dark">
            Booking is temporarily unavailable while the studio updates its packages. Please check back soon.
          </p>
        ) : (
          <BookingWizard
            catalog={catalog}
            prefill={{ categorySlug: params.category, packageId: params.package }}
            paystackLive={isPaystackConfigured}
          />
        )}
      </div>
    </div>
  );
}