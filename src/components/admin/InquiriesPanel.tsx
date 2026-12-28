'use client';

import type { AdminData } from './shared';
import { IconMail } from '../Icons';

export default function InquiriesPanel({ data }: { data: AdminData }) {
  if (data.inquiries.length === 0) {
    return (
      <div className="rounded-sm border border-outline-light bg-alabaster-elevated p-gutter-xl text-center font-body text-body-lg text-muted-light">
        No inquiries yet. Messages from the contact form land here.
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-2">
      {data.inquiries.map((i) => (
        <article key={i.id} className="flex flex-col gap-gutter-sm rounded-sm border border-outline-light bg-alabaster-elevated p-gutter-lg">
          <div className="flex items-start justify-between gap-gutter-md">
            <div>
              <p className="font-body text-body-md font-semibold">{i.name}</p>
              <a href={`mailto:${i.email}`} className="inline-flex items-center gap-gutter-xs font-body text-body-md text-champagne-deep underline-offset-4 hover:underline">
                <IconMail className="h-3.5 w-3.5" /> {i.email}
              </a>
            </div>
            <time className="font-mono text-mono-sm tabular-nums text-muted-light">
              {new Date(i.created_at).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })}
            </time>
          </div>
          <p className="whitespace-pre-wrap font-body text-body-md text-muted-light">{i.message}</p>
        </article>
      ))}
    </div>
  );
}