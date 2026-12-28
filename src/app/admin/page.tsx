import type { Metadata } from 'next';
import AdminLogin from '@/components/admin/AdminLogin';
import AdminDashboard from '@/components/admin/AdminDashboard';
import { isAdmin } from '@/lib/auth';
import { isSupabaseConfigured } from '@/lib/config';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin Dashboard',
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const authed = await isAdmin();
  if (!authed) return <AdminLogin supabaseMode={isSupabaseConfigured} />;
  return <AdminDashboard />;
}