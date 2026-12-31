import type { Metadata } from 'next';
import Link from 'next/link';
import ClearDraft from '@/components/booking/ClearDraft';
import RefreshStatus from '@/components/booking/RefreshStatus';
import { IconArrowRight, IconCalendar, IconCheck, IconWhatsApp } from '@/components/Icons';
import { confirmIfPaid } from '@/lib/verification';
import { formatNaira } from '@/lib/currency';
import { getSiteContent } from '@/lib/data';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Booking Confirmation' };

export default async function ConfirmedPage({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string; trxref?: string; paystack_reference?: string }>;
}) {
  const params = await searchParams;
  const reference = params.reference ?? '';
  const trxref = params.trxref ?? params.paystack_reference;
  const booking = reference ? await confirmIfPaid(reference, trxref) : null;

  if (!booking) {
    return (
      <div className="bg-charcoal py-section-lg text-on-charcoal">
        <div className="mx-auto max-w-2xl px-gutter-md text-center md:px-gutter-xl">
          <h1 className="font-headline text-headline-lg-mobile uppercase md:text-headline-lg">Booking Not Found</h1>
          <p className="mt-gutter-md font-body text-body-lg text-muted-dark">
            We couldn&apos;t locate that booking reference. If you just paid, please contact the studio with your payment receipt.
          </p>
          <div className="mt-gutter-xl flex justify-center gap-gutter-md">
            <Link href="/book" className="btn-primary">Start a Booking</Link>
            <Link href="/contact" className="btn-outline-dark">Contact Studio</Link>
          </div>
        </div>
      </div>
    );
  }

  const confirmed = booking.status === 'confirmed' || booking.status === 'completed';
  const conflict = booking.status === 'date_conflict';
  const dateLabel = new Date(`${booking.shoot_date}T12:00:00`).toLocaleDateString('en-NG', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const waHref = `https://wa.me/${(await getSiteContent()).contact.whatsappNumber}?text=${encodeURIComponent(
    `Hello Williams Photography! My booking reference is ${booking.reference}.`
  )}`;

  return (
    <div className="bg-charcoal py-section-lg text-on-charcoal">
      <ClearDraft />
      <div className="mx-auto max-w-3xl px-gutter-md md:px-gutter-xl">
        <div className="flex flex-col items-center text-center">
          <span
            className={`inline-flex h-16 w-16 items-center justify-center rounded-full ${
              confirmed ? 'bg-success text-on-success' : conflict ? 'bg-error text-on-error' : 'bg-champagne text-on-champagne'
            }`}
          >
            {confirmed ? <IconCheck className="h-8 w-8" /> : <IconCalendar className="h-8 w-8" />}
          </span>
          <p className="eyebrow mt-gutter-lg text-champagne">Booking {booking.reference}</p>
          <h1 className="mt-gutter-sm font-headline text-headline-lg-mobile uppercase md:text-headline-lg">
            {confirmed
              ? 'Deposit Verified — Date Locked.'
              : conflict
                ? 'Payment Received — Date Needs Attention'
                : 'Payment Pending Verification'}
          </h1>
          <p className="mt-gutter-md max-w-xl font-body text-body-lg text-muted-dark">
            {confirmed
              ? `Thank you, ${booking.client_name}. Your studio date is officially reserved. A WhatsApp confirmation with your arrival time is on its way.`
              : conflict
                ? 'Your deposit was received, but another client confirmed this date moments earlier. The studio will contact you immediately to move your session or refund in full.'
                : 'We have not yet verified your deposit with Paystack. If you completed payment, it usually confirms within a minute — re-check below.'}
          </p>
        </div>

        <div className="mt-gutter-xl rounded-sm border border-outline-dark bg-charcoal-elevated p-gutter-lg md:p-gutter-xl">
          <dl className="grid grid-cols-1 gap-gutter-md font-body text-body-md sm:grid-cols-2">
            <div><dt className="text-muted-dark">Session</dt><dd className="mt-1 font-semibold">{booking.category_name}</dd></div>
            <div><dt className="text-muted-dark">Package</dt><dd className="mt-1 font-semibold">{booking.package_name}</dd></div>
            <div><dt className="text-muted-dark">Shoot date</dt><dd className="mt-1 font-semibold tabular-nums">{dateLabel}</dd></div>
            <div><dt className="text-muted-dark">Client</dt><dd className="mt-1 font-semibold">{booking.client_name}</dd></div>
            <div className="border-t border-outline-dark pt-gutter-md">
              <dt className="text-muted-dark">70% deposit {confirmed || conflict ? '(paid)' : '(due)'}</dt>
              <dd className={`mt-1 font-headline text-title-lg font-semibold tabular-nums ${confirmed || conflict ? 'text-success' : 'text-champagne'}`}>
                {formatNaira(booking.deposit_amount)}
              </dd>
            </div>
            <div className="border-t border-outline-dark pt-gutter-md">
              <dt className="text-muted-dark">30% balance (shoot day)</dt>
              <dd className="mt-1 font-headline text-title-lg font-semibold tabular-nums text-champagne">{formatNaira(booking.balance_due)}</dd>
            </div>
          </dl>
        </div>

        <div className="mt-gutter-xl flex flex-wrap items-center justify-center gap-gutter-md">
          {!confirmed && !conflict && <RefreshStatus reference={booking.reference} trxref={trxref} />}
          <a href={waHref} target="_blank" rel="noopener noreferrer" className="btn-primary">
            <IconWhatsApp className="h-4 w-4" /> Message the Studio
          </a>
          <Link href="/packages" className="btn-outline-dark">
            Explore Packages <IconArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {confirmed && (
          <p className="mt-gutter-xl text-center font-body text-body-md text-muted-dark">
            Arrive 10 minutes early with pressed outfits. Your private gallery lands 5–7 working days after the shoot.
          </p>
        )}
      </div>
    </div>
  );
}