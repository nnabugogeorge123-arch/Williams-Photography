'use client';

import { useEffect, useRef, useState } from 'react';
import { saveSiteSection, uploadHeroImage, type AdminData, type ToastFn } from './shared';
import type { HeroContent, HeroSlide } from '@/lib/types';
import { mediaUrl } from '@/lib/media-url';
import { IconChevronDown, IconChevronUp, IconPlus, IconSpinner, IconTrash, IconUpload } from '../Icons';

export default function HeroMediaPanel({
  data,
  refresh,
  toast,
}: {
  data: AdminData;
  refresh: () => Promise<void>;
  toast: ToastFn;
}) {
  const [hero, setHero] = useState<HeroContent>(data.site.hero);
  const [busy, setBusy] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const addInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setHero(data.site.hero);
  }, [data.site.hero]);

  const dirty = JSON.stringify(hero) !== JSON.stringify(data.site.hero);

  async function persist(next: HeroContent, message: string) {
    setHero(next);
    setSaving(true);
    try {
      await saveSiteSection('hero', next);
      toast(message);
      await refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Save failed', 'error');
    } finally {
      setSaving(false);
    }
  }

  function patchSlide(id: string, patch: Partial<HeroSlide>) {
    setHero((h) => ({ ...h, slides: h.slides.map((s) => (s.id === id ? { ...s, ...patch } : s)) }));
  }

  async function addSlide(file: File) {
    setBusy('new');
    try {
      const url = await uploadHeroImage(file);
      const slide: HeroSlide = {
        id: `hero-slide-${Date.now().toString(36)}`,
        image: url,
        eyebrow: 'Williams Photography',
        title: '',
        sub: '',
      };
      await persist({ ...hero, slides: [...hero.slides, slide] }, 'Slide added — live on the homepage');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      setBusy(null);
      if (addInput.current) addInput.current.value = '';
    }
  }

  async function replaceImage(id: string, file: File) {
    setBusy(id);
    try {
      const url = await uploadHeroImage(file);
      await persist(
        { ...hero, slides: hero.slides.map((s) => (s.id === id ? { ...s, image: url } : s)) },
        'Slide image replaced — live on the homepage'
      );
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      setBusy(null);
    }
  }

  async function move(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= hero.slides.length) return;
    const slides = [...hero.slides];
    [slides[index], slides[target]] = [slides[target], slides[index]];
    await persist({ ...hero, slides }, 'Slide order updated');
  }

  async function remove(id: string) {
    if (hero.slides.length <= 1) {
      toast('Keep at least one hero slide', 'error');
      return;
    }
    await persist({ ...hero, slides: hero.slides.filter((s) => s.id !== id) }, 'Slide deleted');
  }

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <p className="max-w-2xl font-body text-body-md text-muted-light">
          The homepage hero crossfades through these slides every 6.5 seconds with a slow Ken Burns
          zoom. Uploads, reordering, replacements and deletions go live immediately.
        </p>
        <button
          type="button"
          onClick={() => addInput.current?.click()}
          disabled={busy !== null || saving}
          className="btn-dark !py-gutter-sm"
        >
          {busy === 'new' ? <IconSpinner className="h-4 w-4 animate-spin" /> : <IconPlus className="h-4 w-4" />} Add Slide
        </button>
        <input
          ref={addInput}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/heic"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void addSlide(f);
          }}
        />
      </div>

      {/* Global hero copy */}
      <div className="rounded-sm border border-outline-light bg-alabaster-elevated p-gutter-lg">
        <p className="eyebrow text-champagne-deep">Default Hero Copy</p>
        <p className="mt-gutter-xs font-body text-body-md text-muted-light">
          Used on any slide whose own title or subtitle is left empty.
        </p>
        <div className="mt-gutter-md grid grid-cols-1 gap-gutter-md lg:grid-cols-2">
          <label className="flex flex-col gap-gutter-xs">
            <span className="field-label">Headline</span>
            <input
              value={hero.headline}
              onChange={(e) => setHero((h) => ({ ...h, headline: e.target.value }))}
              className="input-light"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="field-label">CTA Button Label</span>
            <input
              value={hero.ctaLabel}
              onChange={(e) => setHero((h) => ({ ...h, ctaLabel: e.target.value }))}
              className="input-light"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs lg:col-span-2">
            <span className="field-label">Subheadline</span>
            <textarea
              value={hero.subheadline}
              onChange={(e) => setHero((h) => ({ ...h, subheadline: e.target.value }))}
              rows={2}
              className="input-light resize-y"
            />
          </label>
        </div>
      </div>

      {/* Slides */}
      <div className="flex flex-col gap-gutter-md">
        {hero.slides.map((s, i) => (
          <SlideCard
            key={s.id}
            slide={s}
            index={i}
            total={hero.slides.length}
            busy={busy === s.id}
            disabled={busy !== null || saving}
            fallbackTitle={hero.headline}
            fallbackSub={hero.subheadline}
            onPatch={(patch) => patchSlide(s.id, patch)}
            onMove={(dir) => void move(i, dir)}
            onReplace={(f) => void replaceImage(s.id, f)}
            onDelete={() => void remove(s.id)}
          />
        ))}
      </div>

      <div className="sticky bottom-gutter-md flex flex-wrap items-center justify-between gap-gutter-md rounded-sm border border-outline-light bg-alabaster-elevated p-gutter-md shadow-lg">
        <span className="font-label text-label-sm uppercase text-muted-light">
          {dirty ? 'Unsaved copy changes' : `${hero.slides.length} slide${hero.slides.length > 1 ? 's' : ''} live`}
        </span>
        <button
          type="button"
          onClick={() => void persist(hero, 'Hero copy updated — live on the homepage')}
          disabled={!dirty || saving || busy !== null}
          className="btn-dark !py-gutter-sm disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? <IconSpinner className="h-4 w-4 animate-spin" /> : null} Save Hero Copy
        </button>
      </div>
    </div>
  );
}

function SlideCard({
  slide,
  index,
  total,
  busy,
  disabled,
  fallbackTitle,
  fallbackSub,
  onPatch,
  onMove,
  onReplace,
  onDelete,
}: {
  slide: HeroSlide;
  index: number;
  total: number;
  busy: boolean;
  disabled: boolean;
  fallbackTitle: string;
  fallbackSub: string;
  onPatch: (patch: Partial<HeroSlide>) => void;
  onMove: (dir: -1 | 1) => void;
  onReplace: (file: File) => void;
  onDelete: () => void;
}) {
  const fileInput = useRef<HTMLInputElement>(null);
  return (
    <div className="flex flex-col gap-gutter-md rounded-sm border border-outline-light bg-alabaster-elevated p-gutter-md md:flex-row md:p-gutter-lg">
      <div className="flex shrink-0 flex-row items-start gap-gutter-md md:flex-col">
        <div className="relative aspect-video w-44 overflow-hidden rounded-sm border border-outline-light bg-charcoal md:w-52">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={mediaUrl(slide.image)} alt={`Hero slide ${index + 1}`} className="h-full w-full object-cover object-top" />
          {busy && (
            <div className="absolute inset-0 flex items-center justify-center bg-obsidian/60 text-champagne">
              <IconSpinner className="h-6 w-6 animate-spin" />
            </div>
          )}
          <span className="absolute left-1.5 top-1.5 rounded-sm bg-obsidian/80 px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-champagne">
            {String(index + 1).padStart(2, '0')}
          </span>
        </div>
        <div className="flex flex-row gap-gutter-xs md:flex-row">
          <button
            type="button"
            aria-label={`Move slide ${index + 1} up`}
            onClick={() => onMove(-1)}
            disabled={disabled || index === 0}
            className="inline-flex h-10 w-10 cursor-pointer touch-manipulation select-none items-center justify-center rounded-sm border border-outline-light text-on-alabaster transition-colors hover:border-champagne disabled:cursor-not-allowed disabled:opacity-40"
          >
            <IconChevronUp className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label={`Move slide ${index + 1} down`}
            onClick={() => onMove(1)}
            disabled={disabled || index === total - 1}
            className="inline-flex h-10 w-10 cursor-pointer touch-manipulation select-none items-center justify-center rounded-sm border border-outline-light text-on-alabaster transition-colors hover:border-champagne disabled:cursor-not-allowed disabled:opacity-40"
          >
            <IconChevronDown className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label={`Replace image on slide ${index + 1}`}
            onClick={() => fileInput.current?.click()}
            disabled={disabled}
            className="inline-flex h-10 w-10 cursor-pointer touch-manipulation select-none items-center justify-center rounded-sm border border-outline-light text-on-alabaster transition-colors hover:border-champagne disabled:cursor-not-allowed disabled:opacity-40"
          >
            <IconUpload className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label={`Delete slide ${index + 1}`}
            onClick={onDelete}
            disabled={disabled || total <= 1}
            className="inline-flex h-10 w-10 cursor-pointer touch-manipulation select-none items-center justify-center rounded-sm border border-outline-light text-error transition-colors hover:border-error disabled:cursor-not-allowed disabled:opacity-40"
          >
            <IconTrash className="h-4 w-4" />
          </button>
        </div>
        <input
          ref={fileInput}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/heic"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onReplace(f);
            e.target.value = '';
          }}
        />
      </div>
      <div className="grid flex-1 grid-cols-1 gap-gutter-sm">
        <label className="flex flex-col gap-gutter-xs">
          <span className="field-label">Eyebrow</span>
          <input value={slide.eyebrow} onChange={(e) => onPatch({ eyebrow: e.target.value })} className="input-light" />
        </label>
        <label className="flex flex-col gap-gutter-xs">
          <span className="field-label">Title override (optional)</span>
          <input
            value={slide.title}
            onChange={(e) => onPatch({ title: e.target.value })}
            placeholder={fallbackTitle}
            className="input-light"
          />
        </label>
        <label className="flex flex-col gap-gutter-xs">
          <span className="field-label">Subtitle override (optional)</span>
          <input
            value={slide.sub}
            onChange={(e) => onPatch({ sub: e.target.value })}
            placeholder={fallbackSub}
            className="input-light"
          />
        </label>
      </div>
    </div>
  );
}