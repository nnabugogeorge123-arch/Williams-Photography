'use client';

import { useState } from 'react';
import { IconCheck, IconSpinner } from './Icons';

export default function ContactForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (status === 'sending') return;
    setStatus('sending');
    setError('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not send inquiry.');
      setStatus('sent');
      setName('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : 'Could not send inquiry.');
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-gutter-lg rounded-sm border border-outline-light bg-alabaster-elevated p-gutter-lg md:p-gutter-xl">
      <h2 className="font-headline text-title-lg uppercase">Studio Inquiry Form</h2>
      <div className="grid grid-cols-1 gap-gutter-lg md:grid-cols-2">
        <label className="flex flex-col gap-gutter-xs">
          <span className="field-label">Full Name</span>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className="input-light"
            autoComplete="name"
          />
        </label>
        <label className="flex flex-col gap-gutter-xs">
          <span className="field-label">Email Address</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="input-light"
            autoComplete="email"
          />
        </label>
      </div>
      <label className="flex flex-col gap-gutter-xs">
        <span className="field-label">Message</span>
        <textarea
          rows={5}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your preferred date, shoot style, or videography inquiry..."
          className="input-light resize-y"
        />
      </label>
      <div className="flex flex-col gap-gutter-md sm:flex-row sm:items-center sm:justify-between">
        <div aria-live="polite">
          {status === 'sent' && (
            <p className="inline-flex items-center gap-gutter-sm font-body text-body-md text-success">
              <IconCheck className="h-4 w-4" /> Inquiry received. Our studio team will reply within 2 hours.
            </p>
          )}
          {status === 'error' && <p className="font-body text-body-md text-error">{error}</p>}
        </div>
        <button type="submit" disabled={status === 'sending'} className="btn-dark sm:ml-auto">
          {status === 'sending' ? (
            <>
              <IconSpinner className="h-4 w-4" /> Sending…
            </>
          ) : (
            'Send Inquiry'
          )}
        </button>
      </div>
    </form>
  );
}