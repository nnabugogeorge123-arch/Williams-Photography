import type { Metadata } from 'next';
import Link from 'next/link';
import { IconArrowRight } from '@/components/Icons';

export const metadata: Metadata = {
  title: 'About',
  description:
    'My Photography Journey — the story of Williams Ndifreke Ephraim, the photographer behind Williams Photography in Port Harcourt, Rivers State. Your Story, Our Perspective.',
};

const showcase = [
  { src: '/images/hero-1.jpg', caption: 'Studio Editorial · Champagne Series' },
  { src: '/images/cat-prewedding.jpg', caption: 'Prewedding · Two Stories, One Frame' },
  { src: '/images/hero-3.jpg', caption: 'Lifestyle · Bronze Rim Light' },
  { src: '/images/cat-girls-birthday.jpg', caption: 'Birthday · Golden Celebration' },
  { src: '/images/cat-girls-outdoor.jpg', caption: 'Outdoor · Golden Hour Architecture' },
  { src: '/images/cat-convocation.jpg', caption: 'Convocation · The Milestone Frame' },
];

const principles = [
  {
    title: 'Sculpted Light',
    body: 'One deliberate key light, shaped and flagged until skin tones glow and fabric textures read. No flat flash, no visual noise — just form.',
  },
  {
    title: 'Calm Direction',
    body: 'Most clients are not professional models. We direct quietly and patiently, so the frame catches genuine presence instead of stiff posing.',
  },
  {
    title: 'Gallery-Grade Framing',
    body: 'Every portrait is composed in a 4:5 gallery ratio with careful headroom — ready for the feed, the print wall and the family archive.',
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="border-b border-outline-dark bg-obsidian py-section-lg text-on-obsidian">
        <div className="mx-auto max-w-7xl px-gutter-md md:px-gutter-xl">
          <p className="eyebrow text-champagne">About Williams Photography</p>
          <h1 className="mt-gutter-md max-w-4xl font-headline text-display-lg-mobile uppercase md:text-display-lg">
            My Photography Journey
          </h1>
          <p className="mt-gutter-md font-headline text-title-lg uppercase tracking-[0.18em] text-champagne">
            Your Story, Our Perspective
          </p>
          <p className="mt-gutter-lg max-w-2xl font-body text-body-lg text-muted-dark">
            Based in Peter Odili, Port Harcourt, Rivers State — no walk-in office yet; all
            sessions are confirmed directly via booking.
          </p>
        </div>
      </section>

      <section className="bg-alabaster py-section-lg text-on-alabaster">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-gutter-xl px-gutter-md md:px-gutter-xl lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="aspect-[4/5] w-full overflow-hidden rounded-sm border border-outline-light bg-charcoal">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/about-studio.jpg"
                alt="Behind the scenes inside the Williams Photography studio"
                className="h-full w-full object-cover object-top"
              />
            </div>
          </div>
          <div className="flex flex-col gap-gutter-lg lg:col-span-7 lg:pl-gutter-xl">
            <p className="eyebrow text-champagne-deep">The Story</p>
            <h2 className="font-headline text-headline-lg-mobile uppercase md:text-headline-lg">
              My Photography Journey
            </h2>
            <p className="font-headline text-title-md uppercase tracking-[0.14em] text-champagne-deep">
              Your Story, Our Perspective
            </p>
            <div className="flex max-w-prose flex-col gap-gutter-md font-body text-body-lg text-muted-light">
              <p>
                My name is Williams Ndifreke Ephraim, and my journey into photography started
                with passion and a strong desire to create something meaningful.
              </p>
              <p>
                I didn’t start with everything figured out, and I didn’t have my parents or
                anyone to build the journey for me. I started from scratch, learning as I went.
                I had the opportunity to learn from my Boss DEPRINCE PHOTOGRAPHY who taught me
                photography for free, and I’m forever grateful for that opportunity. I also
                appreciate my boss for the knowledge, guidance, and experience that helped
                shape my skills.
              </p>
              <p>
                Over time, I developed a deeper love for capturing moments and creating images
                that people can look back on and appreciate.
              </p>
              <p>
                Photography has taught me patience, creativity, discipline, and the importance
                of constantly improving. I’m still learning, still exploring new techniques,
                and pushing myself to become better, especially in videography.
              </p>
              <p>
                Today, through WILLIAMS PHOTOGRAPHY, my goal is to create timeless images that
                tell stories, capture real emotions, and make every moment worth remembering.
              </p>
              <p>This is only the beginning of my journey.</p>
            </div>
            <div className="grid grid-cols-1 gap-gutter-lg border-t border-outline-light pt-gutter-lg sm:grid-cols-3">
              {[
                ['4:5', 'Gallery-grade portrait framing'],
                ['5–7 Days', 'Private online gallery delivery'],
                ['70%', 'Deposit locks your studio date'],
              ].map(([v, l]) => (
                <div key={l} className="flex flex-col gap-gutter-xs">
                  <span className="font-headline text-headline-md tabular-nums">{v}</span>
                  <span className="font-body text-body-md text-muted-light">{l}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-outline-dark bg-charcoal py-section-lg text-on-charcoal">
        <div className="mx-auto flex max-w-7xl flex-col gap-gutter-xl px-gutter-md md:px-gutter-xl">
          <div className="max-w-2xl">
            <p className="eyebrow text-champagne">The Aesthetic</p>
            <h2 className="mt-gutter-sm font-headline text-headline-lg-mobile uppercase md:text-headline-lg">
              Three Rules Behind Every Frame
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-gutter-lg md:grid-cols-3">
            {principles.map((p, i) => (
              <div key={p.title} className="flex flex-col gap-gutter-md rounded-sm border border-outline-dark bg-charcoal-elevated p-gutter-xl">
                <span className="font-mono text-mono-sm tabular-nums text-champagne">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="font-headline text-title-lg uppercase">{p.title}</h3>
                <p className="font-body text-body-md text-muted-dark">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-obsidian py-section-lg text-on-obsidian">
        <div className="mx-auto flex max-w-7xl flex-col gap-gutter-xl px-gutter-md md:px-gutter-xl">
          <div className="flex flex-col justify-between gap-gutter-lg md:flex-row md:items-end">
            <div>
              <p className="eyebrow text-champagne">Portrait Showcase</p>
              <h2 className="mt-gutter-sm font-headline text-headline-lg-mobile uppercase md:text-headline-lg">
                Selected Frames
              </h2>
            </div>
            <Link href="/packages" className="inline-flex items-center gap-gutter-sm font-label text-label-lg uppercase text-champagne transition-colors hover:text-on-obsidian">
              Explore Sessions <IconArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-gutter-md md:grid-cols-3 md:gap-gutter-lg">
            {showcase.map((s) => (
              <figure key={s.src} className="group">
                <div className="aspect-[4/5] w-full overflow-hidden rounded-sm border border-outline-dark">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={s.src}
                    alt={s.caption}
                    loading="lazy"
                    className="h-full w-full object-cover object-top transition-transform duration-image-hover ease-image-hover group-hover:scale-[1.03]"
                  />
                </div>
                <figcaption className="mt-gutter-sm font-label text-label-sm uppercase text-muted-dark">
                  {s.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-outline-dark bg-charcoal py-section text-on-charcoal">
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-gutter-lg px-gutter-md md:flex-row md:items-center md:justify-between md:px-gutter-xl">
          <h2 className="max-w-xl font-headline text-headline-lg-mobile uppercase md:text-headline-lg">
            Your Milestone Deserves the Same Light.
          </h2>
          <Link href="/book" className="btn-primary !px-gutter-xl shrink-0">
            Book a Session <IconArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}