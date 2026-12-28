'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { IconSpinner } from '../Icons';

export default function RefreshStatus({ reference, trxref }: { reference: string; trxref?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        try {
          await fetch('/api/payments/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ reference, paystack_reference: trxref }),
          });
          router.refresh();
        } finally {
          setBusy(false);
        }
      }}
      className="btn-outline-dark !py-gutter-sm"
    >
      {busy ? <><IconSpinner className="h-4 w-4" /> Checking…</> : 'Re-check Payment Status'}
    </button>
  );
}