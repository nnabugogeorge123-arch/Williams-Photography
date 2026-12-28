import { getAvailability } from '@/lib/data';

export async function GET(req: Request) {
  const month = new URL(req.url).searchParams.get('month') ?? '';
  if (!/^\d{4}-\d{2}$/.test(month)) {
    return Response.json({ error: 'month must be YYYY-MM' }, { status: 400 });
  }
  const availability = await getAvailability(month);
  return Response.json(availability);
}