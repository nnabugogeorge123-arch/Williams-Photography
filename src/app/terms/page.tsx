import type { Metadata } from 'next';
import Link from 'next/link';
import { IconArrowRight } from '@/components/Icons';

export const metadata: Metadata = {
  title: 'Booking Terms & Conditions',
  description:
    'Williams Photography booking policy: 70% non-refundable deposit, 30% balance on shoot day, rescheduling, delivery and image usage terms.',
};

const sections = [
  {
    title: 'Booking & Deposit',
    body: [
      'A booking is only confirmed after a 70% deposit of the total package price has been successfully paid and verified through Paystack. Until then, the selected date remains open to other clients.',
      'The remaining 30% balance is due on or before the shoot day, payable by transfer or cash at the studio before the session begins.',
      'The deposit amount and balance are calculated automatically at checkout and shown on your booking summary and confirmation.',
    ],
  },
  {
    title: 'Strict No-Refund Policy',
    highlight: true,
    body: [
      'The 70% deposit is STRICTLY NON-REFUNDABLE after payment. Once your deposit is paid, it cannot be refunded for any reason, including cancellation, change of mind, personal emergencies, or failure to attend the session.',
      'The deposit secures studio time, lighting crew scheduling and preparation dedicated exclusively to your session — costs the studio incurs the moment your date is locked.',
      'By checking the acceptance box at checkout and completing payment, you acknowledge and agree to this no-refund policy in full.',
    ],
  },
  {
    title: 'Rescheduling',
    body: [
      'One complimentary reschedule is permitted if requested at least 72 hours before your booked date, subject to availability. The deposit transfers to the new date.',
      'Requests made less than 72 hours before the session, or a missed session without notice, forfeit the deposit. A new booking requires a fresh deposit.',
      'If the studio must cancel (equipment failure, illness, force majeure), you may reschedule at no cost or receive a full deposit refund — the only circumstance in which a refund is possible.',
    ],
  },
  {
    title: 'Shoot Day Conduct',
    body: [
      'Please arrive 10 minutes before your session time with all outfits pressed and accessories ready. Lateness beyond 20 minutes shortens the session; beyond 45 minutes the session may be treated as a no-show.',
      'Outfit counts follow your selected package. Additional outfits or extra edited images can be purchased at the studio, subject to time.',
      'A maximum of one accompanying guest is allowed in the studio (a parent or guardian must accompany minors).',
    ],
  },
  {
    title: 'Delivery & Edited Images',
    body: [
      'Your professionally edited images are delivered through a private online gallery within 5–7 working days after the session.',
      'The number of edited images follows your package. Editing covers colour, skin retouching and light shaping in the studio signature style; heavy manipulation is available on request at an extra cost.',
      'Raw/unedited files are not delivered. Gallery links remain active for 30 days — please download and back up your images within that window.',
    ],
  },
  {
    title: 'Reference Images & Privacy',
    body: [
      'Reference images you upload during booking are used solely to prepare your session (mood, styling, posing) and are visible only to the studio team.',
      'Your contact details are used only for booking communication and are never shared with third parties.',
    ],
  },
  {
    title: 'Image Usage & Copyright',
    body: [
      'Williams Photography retains copyright over all frames. Clients receive a personal-use licence covering prints and social media with credit appreciated.',
      'The studio may feature selected frames in its portfolio and social channels. If you prefer complete privacy, tell us in the booking notes or before your session — we honour it without question.',
      'Commercial usage of images requires a separate written licence.',
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="bg-alabaster py-section-lg text-on-alabaster">
      <div className="mx-auto max-w-4xl px-gutter-md md:px-gutter-xl">
        <p className="eyebrow text-champagne-deep">Policy</p>
        <h1 className="mt-gutter-md font-headline text-headline-lg-mobile uppercase md:text-headline-lg">
          Booking Terms &amp; Conditions
        </h1>
        <p className="mt-gutter-lg max-w-prose font-body text-body-lg text-muted-light">
          These terms govern every session booked with Williams Photography. Please read them
          before paying your deposit — payment constitutes acceptance.
        </p>

        <div className="mt-gutter-xl rounded-sm border-2 border-champagne-deep bg-alabaster-elevated p-gutter-lg md:p-gutter-xl">
          <p className="eyebrow text-champagne-deep">Key Terms at a Glance</p>
          <ul className="mt-gutter-md flex flex-col gap-gutter-sm font-body text-body-lg">
            <li>
              <strong>70% deposit</strong> is required to confirm any booking and lock your date.
            </li>
            <li>
              <strong>Strictly no refunds</strong> on the deposit after payment — for any reason.
            </li>
            <li>
              <strong>30% balance</strong> is due on shoot day before the session begins.
            </li>
            <li>
              <strong>One free reschedule</strong> with at least 72 hours&apos; notice.
            </li>
          </ul>
        </div>

        <div className="mt-section flex flex-col gap-gutter-xl">
          {sections.map((s, i) => (
            <section
              key={s.title}
              className={`rounded-sm border p-gutter-lg md:p-gutter-xl ${
                s.highlight
                  ? 'border-error/40 bg-alabaster-elevated'
                  : 'border-outline-light bg-alabaster-elevated'
              }`}
            >
              <div className="flex items-baseline gap-gutter-md">
                <span className={`font-mono text-mono-sm tabular-nums ${s.highlight ? 'text-error' : 'text-champagne-deep'}`}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h2 className="font-headline text-title-lg uppercase">{s.title}</h2>
              </div>
              <div className="mt-gutter-md flex flex-col gap-gutter-md">
                {s.body.map((p, j) => (
                  <p key={j} className={`font-body text-body-lg ${s.highlight ? 'text-on-alabaster' : 'text-muted-light'}`}>
                    {p}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-section flex flex-col items-start gap-gutter-md border-t border-outline-light pt-gutter-xl sm:flex-row sm:items-center sm:justify-between">
          <p className="font-body text-body-md text-muted-light">
            Questions about these terms? <Link href="/contact" className="text-champagne-deep underline underline-offset-4">Contact the studio</Link> before booking.
          </p>
          <Link href="/book" className="btn-dark shrink-0">
            Book a Session <IconArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}