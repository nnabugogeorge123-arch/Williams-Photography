'use client';

import { useEffect, useState } from 'react';
import { saveSiteSection, type AdminData, type ToastFn } from './shared';
import type { AboutContent, ContactContent } from '@/lib/types';
import { IconSpinner } from '../Icons';

const CONTACT_FIELDS: { key: keyof ContactContent; label: string; hint?: string }[] = [
  { key: 'location', label: 'Location', hint: 'Shown in the nav drawer, footer, About and Contact pages.' },
  { key: 'note', label: 'Booking note', hint: 'Supporting line under the location.' },
  { key: 'whatsappNumber', label: 'WhatsApp number (international digits)', hint: 'e.g. 2348152229716 — used for wa.me links.' },
  { key: 'whatsappDisplay', label: 'WhatsApp display number', hint: 'e.g. 08152229716' },
  { key: 'phoneDisplay', label: 'Phone display number', hint: 'e.g. 07076450553' },
  { key: 'phoneHref', label: 'Phone link', hint: 'e.g. tel:+2347076450553' },
  { key: 'email', label: 'Email' },
  { key: 'instagramHandle', label: 'Instagram handle' },
  { key: 'instagramUrl', label: 'Instagram URL' },
  { key: 'tiktokHandle', label: 'TikTok handle' },
  { key: 'tiktokUrl', label: 'TikTok URL' },
];

export default function SiteContentPanel({
  data,
  refresh,
  toast,
}: {
  data: AdminData;
  refresh: () => Promise<void>;
  toast: ToastFn;
}) {
  return (
    <div className="flex flex-col gap-gutter-xl">
      <AboutEditor about={data.site.about} refresh={refresh} toast={toast} />
      <ContactEditor contact={data.site.contact} refresh={refresh} toast={toast} />
    </div>
  );
}

function AboutEditor({
  about,
  refresh,
  toast,
}: {
  about: AboutContent;
  refresh: () => Promise<void>;
  toast: ToastFn;
}) {
  const [title, setTitle] = useState(about.title);
  const [tagline, setTagline] = useState(about.tagline);
  const [body, setBody] = useState(about.paragraphs.join('\n\n'));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setTitle(about.title);
    setTagline(about.tagline);
    setBody(about.paragraphs.join('\n\n'));
  }, [about]);

  const paragraphs = body.split(/\n\s*\n/).map((p) => p.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean);
  const dirty =
    title !== about.title || tagline !== about.tagline || paragraphs.join('\n\n') !== about.paragraphs.join('\n\n');

  async function save() {
    setSaving(true);
    try {
      await saveSiteSection('about', { title, tagline, paragraphs });
      toast('Story updated — live on the About page');
      await refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Save failed', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-sm border border-outline-light bg-alabaster-elevated p-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <p className="eyebrow text-champagne-deep">About / My Photography Journey</p>
          <p className="mt-gutter-xs max-w-2xl font-body text-body-md text-muted-light">
            This story appears on the About page and the homepage teaser. Separate paragraphs with a
            blank line.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void save()}
          disabled={!dirty || saving}
          className="btn-dark !py-gutter-sm disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? <IconSpinner className="h-4 w-4 animate-spin" /> : null} Save Story
        </button>
      </div>
      <div className="mt-gutter-md grid grid-cols-1 gap-gutter-md lg:grid-cols-2">
        <label className="flex flex-col gap-gutter-xs">
          <span className="field-label">Story title</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} className="input-light" />
        </label>
        <label className="flex flex-col gap-gutter-xs">
          <span className="field-label">Tagline</span>
          <input value={tagline} onChange={(e) => setTagline(e.target.value)} className="input-light" />
        </label>
        <label className="flex flex-col gap-gutter-xs lg:col-span-2">
          <span className="field-label">Story paragraphs ({paragraphs.length})</span>
          <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={14} className="input-light resize-y" />
        </label>
      </div>
    </section>
  );
}

function ContactEditor({
  contact,
  refresh,
  toast,
}: {
  contact: ContactContent;
  refresh: () => Promise<void>;
  toast: ToastFn;
}) {
  const [draft, setDraft] = useState<ContactContent>(contact);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(contact);
  }, [contact]);

  const dirty = JSON.stringify(draft) !== JSON.stringify(contact);

  async function save() {
    setSaving(true);
    try {
      await saveSiteSection('contact', draft);
      toast('Contact details updated — live across the site');
      await refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Save failed', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-sm border border-outline-light bg-alabaster-elevated p-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <p className="eyebrow text-champagne-deep">Contact &amp; Location</p>
          <p className="mt-gutter-xs max-w-2xl font-body text-body-md text-muted-light">
            Updates the Contact page, footer, nav drawer, About header and booking confirmation
            WhatsApp links.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void save()}
          disabled={!dirty || saving}
          className="btn-dark !py-gutter-sm disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? <IconSpinner className="h-4 w-4 animate-spin" /> : null} Save Contact
        </button>
      </div>
      <div className="mt-gutter-md grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
        {CONTACT_FIELDS.map((f) => (
          <label key={f.key} className={`flex flex-col gap-gutter-xs ${f.key === 'location' || f.key === 'note' ? 'sm:col-span-2' : ''}`}>
            <span className="field-label">{f.label}</span>
            <input
              value={draft[f.key]}
              onChange={(e) => setDraft((d) => ({ ...d, [f.key]: e.target.value }))}
              className="input-light"
            />
            {f.hint && <span className="font-body text-[12px] leading-4 text-muted-light">{f.hint}</span>}
          </label>
        ))}
      </div>
    </section>
  );
}