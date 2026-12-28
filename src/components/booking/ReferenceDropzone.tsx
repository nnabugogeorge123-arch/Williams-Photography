'use client';

import { useRef, useState } from 'react';
import { IconClose, IconImage, IconSpinner, IconUpload } from '../Icons';

export interface RefItem {
  path: string;
  name: string;
  preview?: string;
}

const MAX_FILES = 8;

export default function ReferenceDropzone({
  draftId,
  items,
  onChange,
}: {
  draftId: string;
  items: RefItem[];
  onChange: (items: RefItem[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(0);
  const [error, setError] = useState('');

  async function uploadFiles(files: FileList | File[]) {
    setError('');
    const list = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (!list.length) {
      setError('Only image files are supported.');
      return;
    }
    const room = MAX_FILES - items.length;
    if (room <= 0) {
      setError(`Maximum ${MAX_FILES} reference images.`);
      return;
    }
    const batch = list.slice(0, room);
    if (list.length > room) setError(`Only ${room} more image${room === 1 ? '' : 's'} can be added (max ${MAX_FILES}).`);
    setUploading(batch.length);
    const added: RefItem[] = [];
    for (const file of batch) {
      try {
        const form = new FormData();
        form.append('file', file);
        form.append('draft_id', draftId);
        const res = await fetch('/api/uploads', { method: 'POST', body: form });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Upload failed.');
        added.push({ path: json.path, name: file.name, preview: URL.createObjectURL(file) });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Upload failed.');
      }
      setUploading((n) => n - 1);
    }
    if (added.length) onChange([...items, ...added]);
  }

  function remove(path: string) {
    const item = items.find((i) => i.path === path);
    if (item?.preview) URL.revokeObjectURL(item.preview);
    onChange(items.filter((i) => i.path !== path));
  }

  return (
    <div className="flex flex-col gap-gutter-md">
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload reference images"
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click();
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (e.dataTransfer.files.length) uploadFiles(e.dataTransfer.files);
        }}
        className={`flex cursor-pointer touch-manipulation select-none flex-col items-center gap-gutter-sm rounded-sm border-2 border-dashed p-gutter-xl text-center transition-colors duration-state-change ${
          dragging ? 'border-champagne bg-champagne/10' : 'border-outline-dark bg-charcoal-elevated hover:border-champagne/60'
        }`}
      >
        <IconUpload className="h-7 w-7 text-champagne" />
        <p className="font-label text-label-lg uppercase text-on-charcoal">
          Drag &amp; drop reference images
        </p>
        <p className="font-body text-body-md text-muted-dark">
          or tap to browse · up to {MAX_FILES} images · JPEG, PNG, WebP · max 10MB each
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/heic"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) uploadFiles(e.target.files);
            e.target.value = '';
          }}
        />
      </div>

      {uploading > 0 && (
        <p className="inline-flex items-center gap-gutter-sm font-body text-body-md text-muted-dark">
          <IconSpinner className="h-4 w-4" /> Uploading {uploading} image{uploading === 1 ? '' : 's'}…
        </p>
      )}
      {error && <p className="font-body text-body-md text-error">{error}</p>}

      {items.length > 0 && (
        <ul className="grid grid-cols-3 gap-gutter-sm sm:grid-cols-4">
          {items.map((item) => (
            <li key={item.path} className="group relative aspect-[4/5] overflow-hidden rounded-sm border border-outline-dark bg-obsidian">
              {item.preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.preview} alt={item.name} className="h-full w-full object-cover object-top" />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-gutter-xs p-gutter-sm text-muted-dark">
                  <IconImage className="h-6 w-6" />
                  <span className="w-full truncate text-center font-body text-[11px]">{item.name}</span>
                </div>
              )}
              <button
                type="button"
                aria-label={`Remove ${item.name}`}
                onClick={() => remove(item.path)}
                className="absolute right-1 top-1 inline-flex h-8 w-8 cursor-pointer touch-manipulation items-center justify-center rounded-full bg-obsidian/80 text-on-obsidian transition-colors hover:bg-error"
              >
                <IconClose className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}