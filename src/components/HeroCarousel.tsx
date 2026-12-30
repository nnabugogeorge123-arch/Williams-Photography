'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { IconArrowRight, IconChevronLeft, IconChevronRight } from './Icons';

const slides = [
  {
    image: '/images/hero-1.jpg',
    eyebrow: 'Port Harcourt Editorial Portrait & Film Studio',
    title: 'Light. Form. Timeless Presence.',
    sub: 'Minimalist gallery portraiture crafted with sculpted studio lighting and rich, high-contrast warmth.',
  },
  {
    image: '/images/hero-2.jpg',
    eyebrow: 'Prewedding & Couples',
    title: 'Two Stories. One Frame.',
    sub: 'Intimate editorial portraits for couples — quiet direction, deliberate light, unforgettable presence.',
  },
  {
    image: '/images/hero-3.jpg',
    eyebrow: 'Lifestyle & Editorial',
    title: 'Presence, Sculpted in Bronze.',
    sub: 'Urban lifestyle and studio sessions with magazine-grade framing, delivered in 5–7 days.',
  },
];

const INTERVAL = 6500;

export default function HeroCarousel() {
  const [index, setIndex] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const restart = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    timer.current = setInterval(() => setIndex((i) => (i + 1) % slides.length), INTERVAL);
  }, []);

  useEffect(() => {
    restart();
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [restart]);

  const go = (i: number) => {
    setIndex((i + slides.length) % slides.length);
    restart();
  };

  const slide = slides[index];

  return (
    <section className="relative isolate overflow-hidden bg-obsidian" aria-label="Studio showcase">
      <div className="relative h-[calc(100svh-4rem)] min-h-[560px] max-h-[900px] w-full md:h-[calc(100svh-5rem)]">
        {slides.map((s, i) => (
          <div
            key={s.image}
            aria-hidden={i !== index}
            className={`absolute inset-0 transition-opacity duration-[1200ms] ease-image-hover ${
              i === index ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={s.image}
              alt=""
              loading={i === 0 ? 'eager' : 'lazy'}
              className={`h-full w-full object-cover object-top ${i === index ? 'animate-ken-burns' : ''}`}
            />
          </div>
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/70 to-obsidian/10" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-obsidian to-transparent" />

        <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-center px-gutter-md md:px-gutter-xl">
          <div key={index} className="max-w-2xl">
            <p className="eyebrow animate-fade-up text-champagne">{slide.eyebrow}</p>
            <h1
              className="mt-gutter-md animate-fade-up font-headline text-display-lg-mobile uppercase text-on-obsidian md:text-display-lg"
              style={{ animationDelay: '100ms' }}
            >
              {slide.title}
            </h1>
            <p
              className="mt-gutter-lg max-w-prose animate-fade-up font-body text-body-lg text-muted-dark"
              style={{ animationDelay: '200ms' }}
            >
              {slide.sub}
            </p>
            <div className="mt-gutter-xl flex animate-fade-up flex-wrap items-center gap-gutter-md" style={{ animationDelay: '300ms' }}>
              <Link href="/book" className="btn-primary !px-gutter-xl">
                Book a Session <IconArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/packages" className="btn-outline-dark">
                View Packages
              </Link>
            </div>
          </div>

          <div className="absolute bottom-gutter-xl left-gutter-md right-gutter-md flex items-end justify-between md:left-gutter-xl md:right-gutter-xl">
            <div className="flex items-center gap-gutter-md">
              <span className="font-mono text-mono-sm tabular-nums text-champagne">
                {String(index + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
              </span>
              <div className="flex items-center gap-gutter-sm">
                {slides.map((s, i) => (
                  <button
                    key={s.image}
                    type="button"
                    aria-label={`Show slide ${i + 1}`}
                    aria-current={i === index}
                    onClick={() => go(i)}
                    className={`h-1 cursor-pointer touch-manipulation rounded-full transition-all duration-state-change ${
                      i === index ? 'w-10 bg-champagne' : 'w-5 bg-outline-dark hover:bg-muted-dark'
                    }`}
                  />
                ))}
              </div>
            </div>
            <div className="hidden items-center gap-gutter-sm sm:flex">
              <button
                type="button"
                aria-label="Previous slide"
                onClick={() => go(index - 1)}
                className="inline-flex h-11 w-11 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-outline-dark text-on-obsidian transition-colors hover:border-champagne hover:text-champagne"
              >
                <IconChevronLeft />
              </button>
              <button
                type="button"
                aria-label="Next slide"
                onClick={() => go(index + 1)}
                className="inline-flex h-11 w-11 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-outline-dark text-on-obsidian transition-colors hover:border-champagne hover:text-champagne"
              >
                <IconChevronRight />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}