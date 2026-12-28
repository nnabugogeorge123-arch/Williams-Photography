'use client';

import type { BlockedDate, Booking, Category, Inquiry, Package, ReferenceImage } from '@/lib/types';

export interface AdminData {
  categories: Category[];
  packages: Package[];
  bookings: Booking[];
  references: ReferenceImage[];
  blocked_dates: BlockedDate[];
  inquiries: Inquiry[];
}

export type ToastFn = (message: string, kind?: 'success' | 'error') => void;

export async function api(url: string, method: string, body?: unknown): Promise<any> {
  const res = await fetch(url, {
    method,
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `Request failed (${res.status})`);
  return json;
}

export async function uploadCover(file: File, targetType: 'category' | 'package', targetId: string): Promise<string> {
  const form = new FormData();
  form.append('file', file);
  form.append('target_type', targetType);
  form.append('target_id', targetId);
  const res = await fetch('/api/admin/upload-cover', { method: 'POST', body: form });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || 'Upload failed.');
  return json.url as string;
}

export const statusStyles: Record<string, string> = {
  pending: 'bg-champagne/15 text-champagne-deep border-champagne/40',
  confirmed: 'bg-success/10 text-success border-success/40',
  completed: 'bg-obsidian/5 text-on-alabaster border-outline-light',
  cancelled: 'bg-error/10 text-error border-error/40',
  date_conflict: 'bg-error/10 text-error border-error/40',
};

export const statusLabels: Record<string, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  completed: 'Completed',
  cancelled: 'Cancelled',
  date_conflict: 'Date Conflict',
};