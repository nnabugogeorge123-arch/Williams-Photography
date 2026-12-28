'use client';

import { useEffect } from 'react';

export default function ClearDraft() {
  useEffect(() => {
    try {
      localStorage.removeItem('wp-booking-draft-v1');
    } catch {
      // ignore
    }
  }, []);
  return null;
}