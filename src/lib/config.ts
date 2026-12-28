export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';
export const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey && supabaseServiceKey);

export const paystackSecretKey = process.env.PAYSTACK_SECRET_KEY ?? '';
export const isPaystackConfigured = Boolean(paystackSecretKey);

export const adminEmail = process.env.ADMIN_EMAIL ?? '';
export const adminDemoPassword = process.env.ADMIN_DEMO_PASSWORD || 'williams-admin';

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
export const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '2348000000000';

export const studioAddress = '14B Admiralty Way, Lekki Phase 1, Lagos';
export const studioEmail = 'bookings@williamsphotography.ng';
export const studioInstagram = '@williamsphotography.ng';