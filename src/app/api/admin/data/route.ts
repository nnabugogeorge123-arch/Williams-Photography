import { adminErrorResponse, requireAdmin } from '@/lib/auth';
import {
  getSiteContent,
  listAllCategories,
  listAllPackages,
  listAllReferences,
  listBlockedDates,
  listBookings,
  listInquiries,
} from '@/lib/data';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await requireAdmin();
    const [categories, packages, bookings, references, blocked_dates, inquiries, site] = await Promise.all([
      listAllCategories(),
      listAllPackages(),
      listBookings(),
      listAllReferences(),
      listBlockedDates(),
      listInquiries(),
      getSiteContent(),
    ]);
    return Response.json({ categories, packages, bookings, references, blocked_dates, inquiries, site });
  } catch (err) {
    return adminErrorResponse(err);
  }
}