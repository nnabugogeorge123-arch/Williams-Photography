export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';
export const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey && supabaseServiceKey);

export const paystackSecretKey = process.env.PAYSTACK_SECRET_KEY ?? '';
export const isPaystackConfigured = Boolean(paystackSecretKey);

export const adminEmail = process.env.ADMIN_EMAIL ?? '';
export const adminDemoPassword = process.env.ADMIN_DEMO_PASSWORD || 'williams-admin';

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
export const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '2348152229716';
export const whatsappDisplay = '08152229716';

export const studioPhone = '07076450553';
export const studioPhoneHref = 'tel:+2347076450553';
export const studioAddress = 'Peter Odili Axis, Port Harcourt, Rivers State';
export const studioBookingNote = 'No walk-in office yet; all sessions are confirmed directly via booking.';
export const studioEmail = 'bookings@williamsphotography.ng';
export const studioInstagram = '@williams_photography_.1';
export const instagramUrl = 'https://www.instagram.com/williams_photography_.1';
export const studioTikTok = '@.williams.photography';
export const tiktokUrl = 'https://www.tiktok.com/@.williams.photography';