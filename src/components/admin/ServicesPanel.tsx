'use client';

import { useRef, useState } from 'react';
import { api, uploadCover, type AdminData, type ToastFn } from './shared';
import { formatNaira } from '@/lib/currency';
import { mediaUrl } from '@/lib/media-url';
import type { Category, Package } from '@/lib/types';
import { IconChevronDown, IconPlus, IconSpinner, IconTrash, IconUpload } from '../Icons';

export default function ServicesPanel({
  data,
  refresh,
  toast,
}: {
  data: AdminData;
  refresh: () => Promise<void>;
  toast: ToastFn;
}) {
  const [showAdd, setShowAdd] = useState(false);
  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <p className="max-w-2xl font-body text-body-md text-muted-light">
          Upload or replace the 4:5 cover on any category or package, and edit names, outfit counts,
          edited image counts and ₦ prices. Changes go live on the site immediately.
        </p>
        <button type="button" onClick={() => setShowAdd((v) => !v)} className="btn-dark !py-gutter-sm">
          <IconPlus className="h-4 w-4" /> New Category
        </button>
      </div>
      {showAdd && <AddCategoryForm onDone={async () => { setShowAdd(false); await refresh(); }} toast={toast} />}
      {data.categories.map((c) => (
        <CategoryBlock key={c.id} category={c} packages={data.packages.filter((p) => p.category_id === c.id)} refresh={refresh} toast={toast} />
      ))}
    </div>
  );
}

function AddCategoryForm({ onDone, toast }: { onDone: () => Promise<void>; toast: ToastFn }) {
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [tagline, setTagline] = useState('');
  const [group, setGroup] = useState('indoor');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await api('/api/admin/categories', 'POST', {
        name,
        slug: slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
        tagline,
        group_tag: group,
      });
      toast('Category created');
      await onDone();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Create failed', 'error');
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid grid-cols-1 gap-gutter-md rounded-sm border border-champagne/40 bg-alabaster-elevated p-gutter-lg sm:grid-cols-2 lg:grid-cols-4">
      <label className="flex flex-col gap-gutter-xs">
        <span className="field-label">Name</span>
        <input required value={name} onChange={(e) => setName(e.target.value)} className="input-light" placeholder="e.g. Maternity Indoor" />
      </label>
      <label className="flex flex-col gap-gutter-xs">
        <span className="field-label">Slug (URL)</span>
        <input value={slug} onChange={(e) => setSlug(e.target.value)} className="input-light" placeholder="auto from name" />
      </label>
      <label className="flex flex-col gap-gutter-xs">
        <span className="field-label">Tagline</span>
        <input value={tagline} onChange={(e) => setTagline(e.target.value)} className="input-light" placeholder="Short description" />
      </label>
      <div className="flex items-end gap-gutter-sm">
        <label className="flex flex-1 flex-col gap-gutter-xs">
          <span className="field-label">Group</span>
          <select value={group} onChange={(e) => setGroup(e.target.value)} className="input-light">
            <option value="indoor">Indoor</option>
            <option value="outdoor">Outdoor</option>
            <option value="prewedding">Prewedding</option>
            <option value="milestone">Milestone</option>
          </select>
        </label>
        <button type="submit" disabled={busy} className="btn-dark !py-gutter-sm">
          {busy ? <IconSpinner className="h-4 w-4" /> : 'Create'}
        </button>
      </div>
    </form>
  );
}

function CategoryBlock({
  category,
  packages,
  refresh,
  toast,
}: {
  category: Category;
  packages: Package[];
  refresh: () => Promise<void>;
  toast: ToastFn;
}) {
  const [open, setOpen] = useState(true);
  const [name, setName] = useState(category.name);
  const [tagline, setTagline] = useState(category.tagline);
  const [busy, setBusy] = useState(false);
  const coverInput = useRef<HTMLInputElement>(null);

  async function save() {
    setBusy(true);
    try {
      await api('/api/admin/categories', 'PATCH', { id: category.id, name, tagline });
      toast('Category saved');
      await refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Save failed', 'error');
    } finally {
      setBusy(false);
    }
  }

  async function replaceCover(file: File) {
    setBusy(true);
    try {
      await uploadCover(file, 'category', category.id);
      toast('Cover replaced');
      await refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm(`Delete "${category.name}" and all its packages? Existing bookings keep their records.`)) return;
    try {
      await api(`/api/admin/categories?id=${category.id}`, 'DELETE');
      toast('Category deleted');
      await refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  }

  return (
    <section className="overflow-hidden rounded-sm border border-outline-light bg-alabaster-elevated">
      <div className="flex flex-wrap items-center gap-gutter-md border-b border-outline-light bg-alabaster p-gutter-md">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="inline-flex h-10 w-10 cursor-pointer touch-manipulation items-center justify-center rounded-sm border border-outline-light text-on-alabaster transition-colors hover:border-champagne"
        >
          <IconChevronDown className={`h-4 w-4 transition-transform ${open ? '' : '-rotate-90'}`} />
        </button>
        <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-sm border border-outline-light bg-charcoal">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={mediaUrl(category.cover_image)} alt="" className="h-full w-full object-cover object-top" />
        </div>
        <div className="grid min-w-0 flex-1 grid-cols-1 gap-gutter-sm md:grid-cols-2">
          <input value={name} onChange={(e) => setName(e.target.value)} className="input-light font-semibold" aria-label="Category name" />
          <input value={tagline} onChange={(e) => setTagline(e.target.value)} className="input-light" aria-label="Category tagline" placeholder="Tagline" />
        </div>
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <button type="button" onClick={() => coverInput.current?.click()} disabled={busy} className="btn-outline-light !px-gutter-md !py-gutter-xs !text-label-sm">
            <IconUpload className="h-3.5 w-3.5" /> Replace Cover
          </button>
          <input
            ref={coverInput}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) replaceCover(f);
              e.target.value = '';
            }}
          />
          <button type="button" onClick={save} disabled={busy} className="btn-dark !px-gutter-md !py-gutter-xs !text-label-sm">
            {busy ? <IconSpinner className="h-3.5 w-3.5" /> : 'Save'}
          </button>
          <button type="button" onClick={remove} aria-label={`Delete ${category.name}`} className="inline-flex h-9 w-9 cursor-pointer touch-manipulation items-center justify-center rounded-sm border border-outline-light text-error transition-colors hover:border-error">
            <IconTrash className="h-4 w-4" />
          </button>
        </div>
      </div>

      {open && (
        <div className="flex flex-col gap-gutter-md p-gutter-md">
          {packages.map((p) => (
            <PackageRow key={p.id} pkg={p} fallbackImage={category.cover_image} refresh={refresh} toast={toast} />
          ))}
          <AddPackageForm categoryId={category.id} refresh={refresh} toast={toast} />
        </div>
      )}
    </section>
  );
}

function PackageRow({
  pkg,
  fallbackImage,
  refresh,
  toast,
}: {
  pkg: Package;
  fallbackImage: string;
  refresh: () => Promise<void>;
  toast: ToastFn;
}) {
  const [name, setName] = useState(pkg.name);
  const [outfits, setOutfits] = useState(String(pkg.outfit_count));
  const [edited, setEdited] = useState(String(pkg.edited_images));
  const [price, setPrice] = useState(String(pkg.price_ngn));
  const [busy, setBusy] = useState(false);
  const imgInput = useRef<HTMLInputElement>(null);

  async function save() {
    setBusy(true);
    try {
      await api('/api/admin/packages', 'PATCH', {
        id: pkg.id,
        name,
        outfit_count: Number(outfits),
        edited_images: Number(edited),
        price_ngn: Number(price),
      });
      toast('Package saved');
      await refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Save failed', 'error');
    } finally {
      setBusy(false);
    }
  }

  async function replaceImage(file: File) {
    setBusy(true);
    try {
      await uploadCover(file, 'package', pkg.id);
      toast('Package photo replaced');
      await refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm(`Delete package "${pkg.name}"?`)) return;
    try {
      await api(`/api/admin/packages?id=${pkg.id}`, 'DELETE');
      toast('Package deleted');
      await refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-gutter-md rounded-sm border border-outline-light bg-alabaster p-gutter-md">
      <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-sm border border-outline-light bg-charcoal">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={mediaUrl(pkg.image ?? fallbackImage)} alt="" className="h-full w-full object-cover object-top" />
      </div>
      <div className="grid min-w-0 flex-1 grid-cols-2 gap-gutter-sm lg:grid-cols-4">
        <label className="col-span-2 flex flex-col gap-gutter-xs lg:col-span-1">
          <span className="font-label text-[10px] uppercase text-muted-light">Package name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} className="input-light !py-1" />
        </label>
        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-[10px] uppercase text-muted-light">Outfits</span>
          <input type="number" min={1} value={outfits} onChange={(e) => setOutfits(e.target.value)} className="input-light !py-1 tabular-nums" />
        </label>
        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-[10px] uppercase text-muted-light">Edited imgs</span>
          <input type="number" min={1} value={edited} onChange={(e) => setEdited(e.target.value)} className="input-light !py-1 tabular-nums" />
        </label>
        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-[10px] uppercase text-muted-light">Price (₦)</span>
          <input type="number" min={1000} step={500} value={price} onChange={(e) => setPrice(e.target.value)} className="input-light !py-1 tabular-nums" />
        </label>
      </div>
      <div className="flex items-center gap-gutter-sm">
        <span className="hidden font-body text-body-md font-semibold tabular-nums text-champagne-deep xl:block">
          {formatNaira(Number(price) || 0)}
        </span>
        <button type="button" onClick={() => imgInput.current?.click()} disabled={busy} className="btn-outline-light !px-gutter-md !py-gutter-xs !text-label-sm">
          <IconUpload className="h-3.5 w-3.5" /> Photo
        </button>
        <input
          ref={imgInput}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) replaceImage(f);
            e.target.value = '';
          }}
        />
        <button type="button" onClick={save} disabled={busy} className="btn-dark !px-gutter-md !py-gutter-xs !text-label-sm">
          {busy ? <IconSpinner className="h-3.5 w-3.5" /> : 'Save'}
        </button>
        <button type="button" onClick={remove} aria-label={`Delete ${pkg.name}`} className="inline-flex h-9 w-9 cursor-pointer touch-manipulation items-center justify-center rounded-sm border border-outline-light text-error transition-colors hover:border-error">
          <IconTrash className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function AddPackageForm({ categoryId, refresh, toast }: { categoryId: string; refresh: () => Promise<void>; toast: ToastFn }) {
  const [outfits, setOutfits] = useState('1');
  const [edited, setEdited] = useState('4');
  const [price, setPrice] = useState('35000');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await api('/api/admin/packages', 'POST', {
        category_id: categoryId,
        outfit_count: Number(outfits),
        edited_images: Number(edited),
        price_ngn: Number(price),
      });
      toast('Package added');
      await refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Add failed', 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-wrap items-end gap-gutter-md rounded-sm border border-dashed border-outline-light p-gutter-md">
      <span className="font-label text-label-sm uppercase text-muted-light">Add package:</span>
      <label className="flex w-20 flex-col gap-gutter-xs">
        <span className="font-label text-[10px] uppercase text-muted-light">Outfits</span>
        <input type="number" min={1} required value={outfits} onChange={(e) => setOutfits(e.target.value)} className="input-light !py-1 tabular-nums" />
      </label>
      <label className="flex w-24 flex-col gap-gutter-xs">
        <span className="font-label text-[10px] uppercase text-muted-light">Edited imgs</span>
        <input type="number" min={1} required value={edited} onChange={(e) => setEdited(e.target.value)} className="input-light !py-1 tabular-nums" />
      </label>
      <label className="flex w-28 flex-col gap-gutter-xs">
        <span className="font-label text-[10px] uppercase text-muted-light">Price (₦)</span>
        <input type="number" min={1000} step={500} required value={price} onChange={(e) => setPrice(e.target.value)} className="input-light !py-1 tabular-nums" />
      </label>
      <button type="submit" disabled={busy} className="btn-outline-light !py-gutter-xs !text-label-sm">
        {busy ? <IconSpinner className="h-3.5 w-3.5" /> : <><IconPlus className="h-3.5 w-3.5" /> Add</>}
      </button>
    </form>
  );
}