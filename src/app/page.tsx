import Link from 'next/link';
import HeroCarousel from '@/components/HeroCarousel';
import { CategoryCard } from '@/components/Cards';
import { IconArrowRight, IconCalendar, IconCamera, IconCheck } from '@/components/Icons';
import { getCatalog } from '@/lib/data';
import { formatNaira } from '@/lib/currency';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const catalog = await getCatalog();
  const featured = catalog.filter((c) =>
    ['girls-birthday', 'prewedding', 'boys-lifestyle'].includes(c.slug)
  );
  const featuredList = featured.length ? featured : catalog.slice(0, 3);
  const marqueeItems = catalog.map((c) => c.name);

  return (
    <>
      <HeroCarousel />

      {/* Marquee strip */}
      <div className="overflow-hidden border-y border-outline-dark bg-charcoal py-gutter-md" aria-hidden>
        <div className="flex w-max animate-marquee items-center gap-gutter-xl whitespace-nowrap">
          {[...marqueeItems, ...marqueeItems].map((name, i) => (
            <span key={i} className="inline-flex items-center gap-gutter-xl font-label text-label-sm uppercase text-muted-dark">
              {name} <span className="text-champagne">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* Featured categories */}
      <section className="bg-obsidian py-section-lg text-on-obsidian">
        <div className="mx-auto flex max-w-7xl flex-col gap-gutter-xl px-gutter-md md:px-gutter-xl">
          <div className="flex flex-col justify-between gap-gutter-lg md:flex-row md:items-end">
            <div>
              <p className="eyebrow text-champagne">Featured Sessions</p>
              <h2 className="mt-gutter-sm font-headline text-headline-lg-mobile uppercase md:text-headline-lg">
                Signature Studio Categories
              </h2>
            </div>
            <Link href="/packages" className="inline-flex items-center gap-gutter-sm font-label text-label-lg uppercase text-champagne transition-colors hover:text-on-obsidian">
              All {catalog.length} Categories <IconArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-gutter-lg sm:grid-cols-2 lg:grid-cols-3">
            {featuredList.map((c) => (
              <CategoryCard key={c.id} category={c} />
            ))}
          </div>
        </div>
      </section>

      {/* Quick package index */}
      <section className="border-y border-outline-dark bg-charcoal py-section-lg text-on-charcoal">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-gutter-xl px-gutter-md md:px-gutter-xl lg:grid-cols-12">
          <div className="flex flex-col gap-gutter-lg lg:col-span-4">
            <p className="eyebrow text-champagne">Pricing &amp; Packages</p>
            <h2 className="font-headline text-headline-lg-mobile uppercase md:text-headline-lg">
              Curated Studio &amp; Outdoor Sessions
            </h2>
            <p className="max-w-md font-body text-body-md text-muted-dark">
              Every rate is in Nigerian Naira (₦). Pick a category to see outfit counts, edited
              image counts and transparent pricing — then book in minutes from your phone.
            </p>
            <Link href="/packages" className="btn-outline-dark mt-gutter-sm self-start">
              View Full Pricing <IconArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="lg:col-span-8">
            <ol className="divide-y divide-outline-dark border-y border-outline-dark">
              {catalog.map((c, i) => {
                const from = c.packages.length ? Math.min(...c.packages.map((p) => p.price_ngn)) : 0;
                return (
                  <li key={c.id}>
                    <Link
                      href={`/packages?category=${c.slug}`}
                      className="group flex items-center gap-gutter-md py-gutter-lg transition-colors hover:bg-charcoal-elevated md:gap-gutter-lg md:px-gutter-md"
                    >
                      <span className="font-mono text-mono-sm tabular-nums text-champagne">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="flex-1 font-headline text-title-md uppercase transition-colors group-hover:text-champagne md:text-title-lg">
                        {c.name}
                      </span>
                      <span className="hidden font-body text-body-md tabular-nums text-muted-dark sm:block">
                        from {formatNaira(from)}
                      </span>
                      <IconArrowRight className="h-4 w-4 text-muted-dark transition-all group-hover:translate-x-1 group-hover:text-champagne" />
                    </Link>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </section>

      {/* How booking works */}
      <section className="bg-alabaster py-section-lg text-on-alabaster">
        <div className="mx-auto flex max-w-7xl flex-col gap-gutter-xl px-gutter-md md:px-gutter-xl">
          <div className="max-w-2xl">
            <p className="eyebrow text-champagne-deep">How Booking Works</p>
            <h2 className="mt-gutter-sm font-headline text-headline-lg-mobile uppercase md:text-headline-lg">
              Your Date, Locked in Three Steps
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-gutter-lg md:grid-cols-3">
            {[
              {
                icon: <IconCamera className="h-6 w-6" />,
                step: '01',
                title: 'Choose Your Session',
                body: 'Pick a category and package — outfits, edited images and price are fully transparent before you commit.',
              },
              {
                icon: <IconCalendar className="h-6 w-6" />,
                step: '02',
                title: 'Pay 70% to Lock the Date',
                body: 'Pick an open studio date and pay a 70% deposit securely with Paystack. The date is yours the moment payment verifies.',
              },
              {
                icon: <IconCheck className="h-6 w-6" />,
                step: '03',
                title: 'Shoot & Settle 30%',
                body: 'Arrive, get sculpted light and calm direction. The 30% balance is due on shoot day; gallery delivery in 5–7 days.',
              },
            ].map((s) => (
              <div key={s.step} className="flex flex-col gap-gutter-md rounded-sm border border-outline-light bg-alabaster-elevated p-gutter-xl">
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-obsidian text-champagne">
                    {s.icon}
                  </span>
                  <span className="font-mono text-mono-sm tabular-nums text-champagne-deep">{s.step}</span>
                </div>
                <h3 className="font-headline text-title-lg uppercase">{s.title}</h3>
                <p className="font-body text-body-md text-muted-light">{s.body}</p>
              </div>
            ))}
          </div>
          <p className="font-body text-body-md text-muted-light">
            Please note: the 70% deposit is <strong className="text-on-alabaster">strictly non-refundable</strong> after
            payment. Read the full{' '}
            <Link href="/terms" className="text-champagne-deep underline underline-offset-4 hover:text-on-alabaster">
              Booking Terms &amp; Conditions
            </Link>
            .
          </p>
        </div>
      </section>

      {/* About teaser */}
      <section className="bg-obsidian py-section-lg text-on-obsidian">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-gutter-xl px-gutter-md md:px-gutter-xl lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="aspect-[4/5] w-full overflow-hidden rounded-sm border border-outline-dark">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/about-studio.jpg"
                alt="Inside the Williams Photography studio"
                loading="lazy"
                className="h-full w-full object-cover object-top"
              />
            </div>
          </div>
          <div className="flex flex-col gap-gutter-lg lg:col-span-7 lg:pl-gutter-xl">
            <p className="eyebrow text-champagne">About Williams Photography</p>
            <h2 className="font-headline text-headline-lg-mobile uppercase md:text-headline-lg">
              Sculpted Studio Craft, Uncluttered Storytelling.
            </h2>
            <p className="max-w-prose font-body text-body-lg text-muted-dark">
              Every frame is built around deliberate light shaping and calm direction. Milestone
              birthdays, intimate prewedding portraits, convocation celebrations — the studio removes
              visual distractions so skin tones, fabric textures and genuine presence command the frame.
            </p>
            <div className="grid grid-cols-3 gap-gutter-lg border-t border-outline-dark pt-gutter-lg">
              {[
                ['4:5', 'Gallery-grade framing'],
                ['5–7 Days', 'Private gallery delivery'],
                ['70%', 'Deposit locks your date'],
              ].map(([v, l]) => (
                <div key={l} className="flex flex-col gap-gutter-xs">
                  <span className="font-headline text-title-lg tabular-nums text-champagne md:text-headline-md">{v}</span>
                  <span className="font-body text-body-md text-muted-dark">{l}</span>
                </div>
              ))}
            </div>
            <Link href="/about" className="btn-outline-dark mt-gutter-sm self-start">
              Our Story <IconArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative overflow-hidden border-t border-outline-dark bg-charcoal py-section-lg text-on-charcoal">
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            background:
              'radial-gradient(60% 80% at 80% 20%, rgba(198,167,125,0.25) 0%, transparent 60%), radial-gradient(50% 70% at 10% 90%, rgba(115,90,54,0.3) 0%, transparent 60%)',
          }}
          aria-hidden
        />
        <div className="relative mx-auto flex max-w-7xl flex-col items-start gap-gutter-lg px-gutter-md md:px-gutter-xl">
          <p className="eyebrow text-champagne">Limited Studio Dates Each Month</p>
          <h2 className="max-w-3xl font-headline text-headline-lg-mobile uppercase md:text-headline-lg">
            Ready for Portraits That Outlive the Moment?
          </h2>
          <div className="flex flex-wrap gap-gutter-md">
            <Link href="/book" className="btn-primary !px-gutter-xl">
              Book a Session <IconArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/contact" className="btn-outline-dark">
              Talk to the Studio
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}