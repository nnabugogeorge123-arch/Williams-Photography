import { revalidatePath } from 'next/cache';
import { adminErrorResponse, requireAdmin } from '@/lib/auth';
import { getSiteContent, updateSiteSection } from '@/lib/data';
import type { AboutContent, ContactContent, HeroContent } from '@/lib/types';

export const dynamic = 'force-dynamic';

const str = (v: unknown) => String(v ?? '').trim();

function sanitizeHero(value: unknown): HeroContent {
  const v = (value ?? {}) as Record<string, unknown>;
  const headline = str(v.headline);
  const subheadline = str(v.subheadline);
  const ctaLabel = str(v.ctaLabel);
  if (!headline) throw new Error('Hero headline is required.');
  if (!ctaLabel) throw new Error('Hero CTA label is required.');
  if (!Array.isArray(v.slides) || v.slides.length === 0) throw new Error('Keep at least one hero slide.');
  if (v.slides.length > 12) throw new Error('A maximum of 12 hero slides is supported.');
  const slides = v.slides.map((s: Record<string, unknown>, i: number) => {
    const image = str(s?.image);
    if (!image) throw new Error(`Slide ${i + 1} is missing an image.`);
    return {
      id: str(s?.id) || `hero-slide-${i + 1}`,
      image,
      eyebrow: str(s?.eyebrow),
      title: str(s?.title),
      sub: str(s?.sub),
    };
  });
  return { headline, subheadline, ctaLabel, slides };
}

function sanitizeAbout(value: unknown): AboutContent {
  const v = (value ?? {}) as Record<string, unknown>;
  const title = str(v.title);
  const tagline = str(v.tagline);
  if (!title) throw new Error('Story title is required.');
  const paragraphs = Array.isArray(v.paragraphs)
    ? v.paragraphs.map(str).filter(Boolean)
    : [];
  if (paragraphs.length === 0) throw new Error('Write at least one story paragraph.');
  return { title, tagline, paragraphs };
}

const CONTACT_KEYS = [
  'whatsappNumber',
  'whatsappDisplay',
  'phoneDisplay',
  'phoneHref',
  'email',
  'instagramHandle',
  'instagramUrl',
  'tiktokHandle',
  'tiktokUrl',
  'location',
  'note',
] as const;

function sanitizeContact(value: unknown): ContactContent {
  const v = (value ?? {}) as Record<string, unknown>;
  const out = {} as ContactContent;
  for (const key of CONTACT_KEYS) out[key] = str(v[key]);
  if (!/^\d{8,15}$/.test(out.whatsappNumber)) {
    throw new Error('WhatsApp number must be digits in international format, e.g. 2348152229716.');
  }
  if (!out.location) throw new Error('Location is required.');
  return out;
}

export async function GET() {
  try {
    await requireAdmin();
    return Response.json(await getSiteContent());
  } catch (err) {
    return adminErrorResponse(err);
  }
}

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const body = await req.json();
    const section = String(body.section ?? '');
    let site;
    if (section === 'hero') {
      site = await updateSiteSection('hero', sanitizeHero(body.value));
    } else if (section === 'about') {
      site = await updateSiteSection('about', sanitizeAbout(body.value));
    } else if (section === 'contact') {
      site = await updateSiteSection('contact', sanitizeContact(body.value));
    } else {
      throw new Error('Invalid site section.');
    }
    revalidatePath('/', 'layout');
    return Response.json(site);
  } catch (err) {
    return adminErrorResponse(err);
  }
}