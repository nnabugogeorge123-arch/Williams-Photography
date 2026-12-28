/** Client-safe URL resolver for stored cover values (no server imports). */
export function mediaUrl(value: string | null | undefined, fallback = '/images/hero-1.jpg'): string {
  if (!value) return fallback;
  if (value.startsWith('http') || value.startsWith('/')) return value;
  return `/api/media/${value}`;
}