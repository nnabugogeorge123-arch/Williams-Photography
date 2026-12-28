import { adminErrorResponse, requireAdmin } from '@/lib/auth';
import {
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
    const [categories, packages, bookings, references, blocked_dates, inquiries] = await Promise.all([
      listAllCategories(),
      listAllPackages(),
      listBookings(),
      listAllReferences(),
      listBlockedDates(),
      listInquiries(),
    ]);
    return Response.json({ categories, packages, bookings, references, blocked_dates, inquiries });
  } catch (err) {
    return adminErrorResponse(err);
  }
}