-- Williams Photography — Supabase schema, storage & seed
-- Run in the Supabase SQL editor. Then create the admin user in
-- Authentication → Users and set ADMIN_EMAIL in the app environment.

create extension if not exists pgcrypto;

-- ── Tables ──────────────────────────────────────────────────

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  tagline text not null default '',
  group_tag text not null default 'indoor' check (group_tag in ('indoor','outdoor','prewedding','milestone')),
  cover_image text not null default '/images/hero-1.jpg',
  sort_order int not null default 99,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists packages (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references categories(id) on delete cascade,
  name text not null,
  outfit_count int not null check (outfit_count > 0),
  edited_images int not null check (edited_images > 0),
  price_ngn int not null check (price_ngn > 0),
  image text,
  sort_order int not null default 99,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  reference text unique not null,
  category_id uuid references categories(id) on delete set null,
  category_name text not null,
  package_id uuid references packages(id) on delete set null,
  package_name text not null,
  outfit_count int not null,
  edited_images int not null,
  client_name text not null,
  phone text not null,
  email text not null,
  notes text not null default '',
  shoot_date date not null,
  total_price int not null,
  deposit_amount int not null,
  balance_due int not null,
  status text not null default 'pending' check (status in ('pending','confirmed','completed','cancelled','date_conflict')),
  paystack_reference text,
  deposit_paid_at timestamptz,
  balance_paid_at timestamptz,
  terms_accepted boolean not null default false,
  created_at timestamptz not null default now()
);

-- One confirmed shoot per day: the studio date locks after deposit verification.
create unique index if not exists one_confirmed_booking_per_day
  on bookings (shoot_date) where status in ('confirmed','completed');

create table if not exists reference_images (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id) on delete cascade,
  path text not null,
  created_at timestamptz not null default now()
);

create table if not exists blocked_dates (
  id uuid primary key default gen_random_uuid(),
  date date unique not null,
  reason text not null default 'Admin Blocked',
  created_at timestamptz not null default now()
);

create table if not exists inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  message text not null,
  created_at timestamptz not null default now()
);

-- CMS-editable site content: one row per section ('hero', 'about', 'contact').
create table if not exists site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- ── Row Level Security ──────────────────────────────────────
-- The app talks to Postgres through the service role (server-side only).
-- Anon gets read-only access to the public catalog; everything else is locked.

alter table categories enable row level security;
alter table packages enable row level security;
alter table bookings enable row level security;
alter table reference_images enable row level security;
alter table blocked_dates enable row level security;
alter table inquiries enable row level security;
alter table site_settings enable row level security;

drop policy if exists "public read active categories" on categories;
create policy "public read active categories" on categories for select to anon using (active = true);

drop policy if exists "public read active packages" on packages;
create policy "public read active packages" on packages for select to anon using (active = true);

drop policy if exists "public read blocked dates" on blocked_dates;
create policy "public read blocked dates" on blocked_dates for select to anon using (true);

drop policy if exists "public read site settings" on site_settings;
create policy "public read site settings" on site_settings for select to anon using (true);

-- ── Storage buckets ─────────────────────────────────────────

insert into storage.buckets (id, name, public) values ('covers', 'covers', true)
  on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('reference-images', 'reference-images', false)
  on conflict (id) do nothing;

drop policy if exists "public read covers" on storage.objects;
create policy "public read covers" on storage.objects for select to anon
  using (bucket_id = 'covers');

-- ── Seed: categories ────────────────────────────────────────

insert into categories (slug, name, tagline, group_tag, cover_image, sort_order) values
  ('girls-birthday', 'Indoor (Girls Birthdays)', 'High-contrast studio birthday portraits', 'indoor', '/images/cat-girls-birthday.jpg', 1),
  ('boys-indoor', 'Boys Indoor Photoshoot', 'Tailored studio lighting & sharp framing', 'indoor', '/images/cat-boys-indoor.jpg', 2),
  ('prewedding', 'Indoor Prewedding Photoshoot', 'Intimate editorial portraits for couples', 'prewedding', '/images/cat-prewedding.jpg', 3),
  ('convocation', 'Convocation Indoor Packages (Boys and Girls)', 'Boys & Girls graduation studio portraits', 'milestone', '/images/cat-convocation.jpg', 4),
  ('kiddies', 'Kiddies Indoor Photoshoot', 'Warm, patient studio sessions for children', 'milestone', '/images/cat-kiddies.jpg', 5),
  ('girls-outdoor', 'Girls Outdoor Photoshoot', 'Golden hour architectural & natural light', 'outdoor', '/images/cat-girls-outdoor.jpg', 6),
  ('boys-lifestyle', 'Boys Lifestyle Photoshoot', 'Urban editorial & lifestyle portraiture', 'outdoor', '/images/cat-boys-lifestyle.jpg', 7)
on conflict (slug) do nothing;

-- ── Seed: packages (NGN) ────────────────────────────────────

insert into packages (category_id, name, outfit_count, edited_images, price_ngn, sort_order)
select c.id, p.name, p.outfits, p.edited, p.price, p.ord
from (values
  ('girls-birthday', '1 Outfit (4 edited pictures)', 1, 4, 35000, 1),
  ('girls-birthday', '2 Outfits (6 edited pictures)', 2, 6, 55000, 2),
  ('girls-birthday', '3 Outfits (9 edited pictures)', 3, 9, 75000, 3),
  ('boys-indoor', '1 Outfit (4 Pictures)', 1, 4, 40000, 1),
  ('boys-indoor', '2 Outfits (6 Pictures)', 2, 6, 55000, 2),
  ('prewedding', '1 Outfit (4 edited pictures)', 1, 4, 50000, 1),
  ('prewedding', '2 Outfits (8 edited pictures)', 2, 8, 65000, 2),
  ('prewedding', '3 Outfits (9 Pictures)', 3, 9, 75000, 3),
  ('prewedding', '3 Outfits (12 edited pictures)', 3, 12, 85000, 4),
  ('convocation', '1 Outfit (4 edited pictures)', 1, 4, 35000, 1),
  ('convocation', '2 Outfits (6 edited pictures)', 2, 6, 55000, 2),
  ('convocation', '3 Outfits (9 edited pictures)', 3, 9, 75000, 3),
  ('kiddies', '1 Outfit (4 edited pictures)', 1, 4, 35000, 1),
  ('kiddies', '2 Outfits (6 edited pictures)', 2, 6, 45000, 2),
  ('kiddies', '3 Outfits (9 edited pictures)', 3, 9, 60000, 3),
  ('girls-outdoor', '1 Outfit (4 edited pictures)', 1, 4, 48500, 1),
  ('girls-outdoor', '2 Outfits (6 edited pictures)', 2, 6, 60000, 2),
  ('girls-outdoor', '3 Outfits (9 edited pictures)', 3, 9, 80000, 3),
  ('boys-lifestyle', '1 Outfit (4 edited pictures)', 1, 4, 55000, 1),
  ('boys-lifestyle', '2 Outfits (6 edited pictures)', 2, 6, 70000, 2),
  ('boys-lifestyle', '3 Outfits (9 edited pictures)', 3, 9, 90000, 3)
) as p(slug, name, outfits, edited, price, ord)
join categories c on c.slug = p.slug
where not exists (
  select 1 from packages x where x.category_id = c.id and x.name = p.name
);