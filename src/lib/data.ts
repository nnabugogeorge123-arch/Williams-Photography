import 'server-only';
import crypto from 'crypto';
import { isSupabaseConfigured } from './config';
import { serviceClient } from './supabase';
import { getDb, persist, uid } from './demo-store';
import { seedSiteContent } from './seed';
import { balanceFor, depositFor } from './currency';
import type {
  Availability,
  BlockedDate,
  Booking,
  CatalogCategory,
  Category,
  Inquiry,
  Package,
  ReferenceImage,
  SiteContent,
} from './types';

// ─────────────────────────────────────────────────────────────
// Site content (hero, about, contact) — CMS editable
// ─────────────────────────────────────────────────────────────

export type SiteSection = keyof SiteContent;

export async function getSiteContent(): Promise<SiteContent> {
  if (isSupabaseConfigured) {
    const { data, error } = await serviceClient().from('site_settings').select('key, value');
    if (error) throw new Error(error.message);
    const stored = new Map((data ?? []).map((r) => [r.key as string, r.value]));
    return {
      hero: { ...seedSiteContent.hero, ...(stored.get('hero') ?? {}) },
      about: { ...seedSiteContent.about, ...(stored.get('about') ?? {}) },
      contact: { ...seedSiteContent.contact, ...(stored.get('contact') ?? {}) },
    };
  }
  const db = getDb();
  const site = db.site ?? seedSiteContent;
  return {
    hero: { ...seedSiteContent.hero, ...site.hero },
    about: { ...seedSiteContent.about, ...site.about },
    contact: { ...seedSiteContent.contact, ...site.contact },
  };
}

export async function updateSiteSection<K extends SiteSection>(
  section: K,
  value: SiteContent[K]
): Promise<SiteContent> {
  if (isSupabaseConfigured) {
    const { error } = await serviceClient()
      .from('site_settings')
      .upsert({ key: section, value, updated_at: new Date().toISOString() }, { onConflict: 'key' });
    if (error) throw new Error(error.message);
  } else {
    const db = getDb();
    db.site = { ...(db.site ?? seedSiteContent), [section]: value };
    await persist();
  }
  return getSiteContent();
}

// ─────────────────────────────────────────────────────────────
// Catalog
// ─────────────────────────────────────────────────────────────

export async function getCatalog(): Promise<CatalogCategory[]> {
  let categories: Category[];
  let packages: Package[];
  if (isSupabaseConfigured) {
    const sb = serviceClient();
    const [c, p] = await Promise.all([
      sb.from('categories').select('*').eq('active', true).order('sort_order'),
      sb.from('packages').select('*').eq('active', true).order('sort_order'),
    ]);
    if (c.error) throw new Error(c.error.message);
    if (p.error) throw new Error(p.error.message);
    categories = c.data as Category[];
    packages = p.data as Package[];
  } else {
    const db = getDb();
    categories = db.categories.filter((c) => c.active).sort((a, b) => a.sort_order - b.sort_order);
    packages = db.packages.filter((p) => p.active).sort((a, b) => a.sort_order - b.sort_order);
  }
  return categories.map((c) => ({
    ...c,
    packages: packages.filter((p) => p.category_id === c.id),
  }));
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  if (isSupabaseConfigured) {
    const { data } = await serviceClient().from('categories').select('*').eq('slug', slug).maybeSingle();
    return (data as Category) ?? null;
  }
  return getDb().categories.find((c) => c.slug === slug) ?? null;
}

export async function getPackageById(id: string): Promise<Package | null> {
  if (isSupabaseConfigured) {
    const { data } = await serviceClient().from('packages').select('*').eq('id', id).maybeSingle();
    return (data as Package) ?? null;
  }
  return getDb().packages.find((p) => p.id === id) ?? null;
}

export async function getCategoryById(id: string): Promise<Category | null> {
  if (isSupabaseConfigured) {
    const { data } = await serviceClient().from('categories').select('*').eq('id', id).maybeSingle();
    return (data as Category) ?? null;
  }
  return getDb().categories.find((c) => c.id === id) ?? null;
}

// ─────────────────────────────────────────────────────────────
// Availability
// ─────────────────────────────────────────────────────────────

export async function getAvailability(month: string): Promise<Availability> {
  const start = `${month}-01`;
  const [y, m] = month.split('-').map(Number);
  const lastDay = new Date(y, m, 0).getDate();
  const end = `${month}-${String(lastDay).padStart(2, '0')}`;
  if (isSupabaseConfigured) {
    const sb = serviceClient();
    const [blocked, booked] = await Promise.all([
      sb.from('blocked_dates').select('date').gte('date', start).lte('date', end),
      sb.from('bookings').select('shoot_date').in('status', ['confirmed', 'completed']).gte('shoot_date', start).lte('shoot_date', end),
    ]);
    return {
      blocked: (blocked.data ?? []).map((r) => r.date as string),
      booked: (booked.data ?? []).map((r) => r.shoot_date as string),
    };
  }
  const db = getDb();
  return {
    blocked: db.blocked_dates.filter((b) => b.date >= start && b.date <= end).map((b) => b.date),
    booked: db.bookings
      .filter((b) => ['confirmed', 'completed'].includes(b.status) && b.shoot_date >= start && b.shoot_date <= end)
      .map((b) => b.shoot_date),
  };
}

export async function isDateTaken(date: string): Promise<boolean> {
  const month = date.slice(0, 7);
  const a = await getAvailability(month);
  return a.blocked.includes(date) || a.booked.includes(date);
}

// ─────────────────────────────────────────────────────────────
// Bookings
// ─────────────────────────────────────────────────────────────

export interface CreateBookingInput {
  category_id: string;
  package_id: string;
  client_name: string;
  phone: string;
  email: string;
  notes: string;
  shoot_date: string;
  terms_accepted: boolean;
  reference_paths: string[];
}

export async function createBooking(input: CreateBookingInput): Promise<Booking> {
  const category = await getCategoryById(input.category_id);
  const pkg = await getPackageById(input.package_id);
  if (!category || !pkg || pkg.category_id !== category.id) {
    throw new Error('Invalid package selection.');
  }
  if (!input.terms_accepted) throw new Error('Booking terms must be accepted.');
  if (await isDateTaken(input.shoot_date)) {
    throw new Error('That date has just been taken or blocked. Please pick another date.');
  }
  const total = pkg.price_ngn;
  const reference = `WP-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const booking: Booking = {
    id: uid('bk'),
    reference,
    category_id: category.id,
    category_name: category.name,
    package_id: pkg.id,
    package_name: pkg.name,
    outfit_count: pkg.outfit_count,
    edited_images: pkg.edited_images,
    client_name: input.client_name,
    phone: input.phone,
    email: input.email,
    notes: input.notes,
    shoot_date: input.shoot_date,
    total_price: total,
    deposit_amount: depositFor(total),
    balance_due: balanceFor(total),
    status: 'pending',
    paystack_reference: null,
    deposit_paid_at: null,
    balance_paid_at: null,
    terms_accepted: true,
    created_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured) {
    const sb = serviceClient();
    const { id: _omit, ...row } = booking;
    const { data, error } = await sb.from('bookings').insert(row).select().single();
    if (error) throw new Error(error.message);
    const saved = data as Booking;
    if (input.reference_paths.length) {
      await sb.from('reference_images').insert(
        input.reference_paths.map((p) => ({ booking_id: saved.id, path: p }))
      );
    }
    return saved;
  }
  const db = getDb();
  db.bookings.push(booking);
  for (const p of input.reference_paths) {
    db.references.push({ id: uid('ref'), booking_id: booking.id, path: p, created_at: new Date().toISOString() });
  }
  await persist();
  return booking;
}

export async function getBookingByReference(reference: string): Promise<Booking | null> {
  if (isSupabaseConfigured) {
    const { data } = await serviceClient().from('bookings').select('*').eq('reference', reference).maybeSingle();
    return (data as Booking) ?? null;
  }
  return getDb().bookings.find((b) => b.reference === reference) ?? null;
}

export async function markDepositPaid(reference: string, paystackReference: string): Promise<Booking | null> {
  const booking = await getBookingByReference(reference);
  if (!booking) return null;
  if (booking.status === 'confirmed' || booking.status === 'completed') return booking;

  const taken = await (async () => {
    if (isSupabaseConfigured) {
      const { data } = await serviceClient()
        .from('bookings')
        .select('id')
        .eq('shoot_date', booking.shoot_date)
        .in('status', ['confirmed', 'completed'])
        .neq('id', booking.id)
        .limit(1);
      return (data ?? []).length > 0;
    }
    return getDb().bookings.some(
      (b) => b.id !== booking.id && b.shoot_date === booking.shoot_date && ['confirmed', 'completed'].includes(b.status)
    );
  })();

  const patch: Partial<Booking> = taken
    ? { status: 'date_conflict', paystack_reference: paystackReference, deposit_paid_at: new Date().toISOString() }
    : { status: 'confirmed', paystack_reference: paystackReference, deposit_paid_at: new Date().toISOString() };

  if (isSupabaseConfigured) {
    const sb = serviceClient();
    const { data, error } = await sb.from('bookings').update(patch).eq('id', booking.id).select().single();
    if (error) {
      if (error.message.includes('one_confirmed_booking_per_day') || error.code === '23505') {
        const { data: conflict, error: e2 } = await sb
          .from('bookings')
          .update({ ...patch, status: 'date_conflict' })
          .eq('id', booking.id)
          .select()
          .single();
        if (e2) throw new Error(e2.message);
        return conflict as Booking;
      }
      throw new Error(error.message);
    }
    return data as Booking;
  }
  Object.assign(booking, patch);
  await persist();
  return booking;
}

export async function listBookings(): Promise<Booking[]> {
  if (isSupabaseConfigured) {
    const { data, error } = await serviceClient().from('bookings').select('*').order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return data as Booking[];
  }
  return [...getDb().bookings].sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function updateBooking(id: string, patch: Partial<Pick<Booking, 'status' | 'balance_paid_at'>>): Promise<Booking> {
  if (isSupabaseConfigured) {
    const { data, error } = await serviceClient().from('bookings').update(patch).eq('id', id).select().single();
    if (error) throw new Error(error.message);
    return data as Booking;
  }
  const booking = getDb().bookings.find((b) => b.id === id);
  if (!booking) throw new Error('Booking not found.');
  Object.assign(booking, patch);
  await persist();
  return booking;
}

// ─────────────────────────────────────────────────────────────
// Reference images
// ─────────────────────────────────────────────────────────────

export async function listAllReferences(): Promise<ReferenceImage[]> {
  if (isSupabaseConfigured) {
    const { data, error } = await serviceClient().from('reference_images').select('*');
    if (error) throw new Error(error.message);
    return data as ReferenceImage[];
  }
  return getDb().references;
}

// ─────────────────────────────────────────────────────────────
// Admin: categories & packages
// ─────────────────────────────────────────────────────────────

export async function listAllCategories(): Promise<Category[]> {
  if (isSupabaseConfigured) {
    const { data, error } = await serviceClient().from('categories').select('*').order('sort_order');
    if (error) throw new Error(error.message);
    return data as Category[];
  }
  return [...getDb().categories].sort((a, b) => a.sort_order - b.sort_order);
}

export async function listAllPackages(): Promise<Package[]> {
  if (isSupabaseConfigured) {
    const { data, error } = await serviceClient().from('packages').select('*').order('sort_order');
    if (error) throw new Error(error.message);
    return data as Package[];
  }
  return [...getDb().packages].sort((a, b) => a.sort_order - b.sort_order);
}

export type CategoryInput = Pick<Category, 'name' | 'slug' | 'tagline' | 'group_tag'> & { cover_image?: string };

export async function createCategory(input: CategoryInput): Promise<Category> {
  const row = {
    ...input,
    cover_image: input.cover_image || '/images/hero-1.jpg',
    sort_order: 99,
    active: true,
  };
  if (isSupabaseConfigured) {
    const { data, error } = await serviceClient().from('categories').insert(row).select().single();
    if (error) throw new Error(error.message);
    return data as Category;
  }
  const db = getDb();
  if (db.categories.some((c) => c.slug === row.slug)) throw new Error('Slug already exists.');
  const category: Category = { id: uid('cat'), ...row, sort_order: db.categories.length + 1 };
  db.categories.push(category);
  await persist();
  return category;
}

export async function updateCategory(id: string, patch: Partial<Category>): Promise<Category> {
  if (isSupabaseConfigured) {
    const { data, error } = await serviceClient().from('categories').update(patch).eq('id', id).select().single();
    if (error) throw new Error(error.message);
    return data as Category;
  }
  const category = getDb().categories.find((c) => c.id === id);
  if (!category) throw new Error('Category not found.');
  Object.assign(category, patch);
  await persist();
  return category;
}

export async function deleteCategory(id: string): Promise<void> {
  if (isSupabaseConfigured) {
    const { error } = await serviceClient().from('categories').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  const db = getDb();
  db.categories = db.categories.filter((c) => c.id !== id);
  db.packages = db.packages.filter((p) => p.category_id !== id);
  await persist();
}

export type PackageInput = Pick<Package, 'category_id' | 'name' | 'outfit_count' | 'edited_images' | 'price_ngn'>;

export async function createPackage(input: PackageInput): Promise<Package> {
  if (isSupabaseConfigured) {
    const { data, error } = await serviceClient()
      .from('packages')
      .insert({ ...input, image: null, sort_order: 99, active: true })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as Package;
  }
  const db = getDb();
  const pkg: Package = {
    id: uid('pkg'),
    ...input,
    image: null,
    sort_order: db.packages.filter((p) => p.category_id === input.category_id).length + 1,
    active: true,
  };
  db.packages.push(pkg);
  await persist();
  return pkg;
}

export async function updatePackage(id: string, patch: Partial<Package>): Promise<Package> {
  if (isSupabaseConfigured) {
    const { data, error } = await serviceClient().from('packages').update(patch).eq('id', id).select().single();
    if (error) throw new Error(error.message);
    return data as Package;
  }
  const pkg = getDb().packages.find((p) => p.id === id);
  if (!pkg) throw new Error('Package not found.');
  Object.assign(pkg, patch);
  await persist();
  return pkg;
}

export async function deletePackage(id: string): Promise<void> {
  if (isSupabaseConfigured) {
    const { error } = await serviceClient().from('packages').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  const db = getDb();
  db.packages = db.packages.filter((p) => p.id !== id);
  await persist();
}

// ─────────────────────────────────────────────────────────────
// Blocked dates
// ─────────────────────────────────────────────────────────────

export async function listBlockedDates(): Promise<BlockedDate[]> {
  if (isSupabaseConfigured) {
    const { data, error } = await serviceClient().from('blocked_dates').select('*').order('date');
    if (error) throw new Error(error.message);
    return data as BlockedDate[];
  }
  return [...getDb().blocked_dates].sort((a, b) => a.date.localeCompare(b.date));
}

export async function blockDate(date: string, reason: string): Promise<BlockedDate> {
  if (isSupabaseConfigured) {
    const { data, error } = await serviceClient()
      .from('blocked_dates')
      .upsert({ date, reason }, { onConflict: 'date' })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as BlockedDate;
  }
  const db = getDb();
  const existing = db.blocked_dates.find((b) => b.date === date);
  if (existing) {
    existing.reason = reason;
    await persist();
    return existing;
  }
  const blocked: BlockedDate = { id: uid('blk'), date, reason };
  db.blocked_dates.push(blocked);
  await persist();
  return blocked;
}

export async function unblockDate(id: string): Promise<void> {
  if (isSupabaseConfigured) {
    const { error } = await serviceClient().from('blocked_dates').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  const db = getDb();
  db.blocked_dates = db.blocked_dates.filter((b) => b.id !== id);
  await persist();
}

// ─────────────────────────────────────────────────────────────
// Inquiries
// ─────────────────────────────────────────────────────────────

export async function createInquiry(name: string, email: string, message: string): Promise<Inquiry> {
  if (isSupabaseConfigured) {
    const { data, error } = await serviceClient().from('inquiries').insert({ name, email, message }).select().single();
    if (error) throw new Error(error.message);
    return data as Inquiry;
  }
  const inquiry: Inquiry = { id: uid('inq'), name, email, message, created_at: new Date().toISOString() };
  getDb().inquiries.push(inquiry);
  await persist();
  return inquiry;
}

export async function listInquiries(): Promise<Inquiry[]> {
  if (isSupabaseConfigured) {
    const { data, error } = await serviceClient().from('inquiries').select('*').order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return data as Inquiry[];
  }
  return [...getDb().inquiries].sort((a, b) => b.created_at.localeCompare(a.created_at));
}