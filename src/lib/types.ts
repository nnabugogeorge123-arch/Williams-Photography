export interface Category {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  group_tag: 'indoor' | 'outdoor' | 'prewedding' | 'milestone';
  cover_image: string;
  sort_order: number;
  active: boolean;
}

export interface Package {
  id: string;
  category_id: string;
  name: string;
  outfit_count: number;
  edited_images: number;
  price_ngn: number;
  image: string | null;
  sort_order: number;
  active: boolean;
}

export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'completed'
  | 'cancelled'
  | 'date_conflict';

export interface Booking {
  id: string;
  reference: string;
  category_id: string | null;
  category_name: string;
  package_id: string | null;
  package_name: string;
  outfit_count: number;
  edited_images: number;
  client_name: string;
  phone: string;
  email: string;
  notes: string;
  shoot_date: string;
  total_price: number;
  deposit_amount: number;
  balance_due: number;
  status: BookingStatus;
  paystack_reference: string | null;
  deposit_paid_at: string | null;
  balance_paid_at: string | null;
  terms_accepted: boolean;
  created_at: string;
}

export interface ReferenceImage {
  id: string;
  booking_id: string;
  path: string;
  created_at: string;
}

export interface BlockedDate {
  id: string;
  date: string;
  reason: string;
}

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  message: string;
  created_at: string;
}

export interface HeroSlide {
  id: string;
  image: string;
  eyebrow: string;
  /** Empty string falls back to the global hero headline. */
  title: string;
  /** Empty string falls back to the global hero subheadline. */
  sub: string;
}

export interface HeroContent {
  headline: string;
  subheadline: string;
  ctaLabel: string;
  slides: HeroSlide[];
}

export interface AboutContent {
  title: string;
  tagline: string;
  paragraphs: string[];
}

export interface ContactContent {
  whatsappNumber: string;
  whatsappDisplay: string;
  phoneDisplay: string;
  phoneHref: string;
  email: string;
  instagramHandle: string;
  instagramUrl: string;
  tiktokHandle: string;
  tiktokUrl: string;
  location: string;
  note: string;
}

export interface SiteContent {
  hero: HeroContent;
  about: AboutContent;
  contact: ContactContent;
}

export interface CatalogCategory extends Category {
  packages: Package[];
}

export interface Availability {
  blocked: string[];
  booked: string[];
}