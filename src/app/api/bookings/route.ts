import { createBooking } from '@/lib/data';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const client_name = String(body.client_name ?? '').trim();
    const phone = String(body.phone ?? '').trim();
    const email = String(body.email ?? '').trim();
    const notes = String(body.notes ?? '').trim().slice(0, 2000);
    const shoot_date = String(body.shoot_date ?? '');
    const reference_paths: string[] = Array.isArray(body.reference_paths)
      ? body.reference_paths.filter((p: unknown) => typeof p === 'string').slice(0, 8)
      : [];

    if (client_name.length < 2) throw new Error('Please enter your full name.');
    if (!/^[+\d][\d\s-]{6,19}$/.test(phone)) throw new Error('Please enter a valid phone / WhatsApp number.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Please enter a valid email address.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(shoot_date)) throw new Error('Please pick a valid date.');
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    if (shoot_date < todayStr) throw new Error('Shoot date cannot be in the past.');
    if (body.terms_accepted !== true) throw new Error('You must accept the Booking Terms & Conditions.');

    const booking = await createBooking({
      category_id: String(body.category_id ?? ''),
      package_id: String(body.package_id ?? ''),
      client_name,
      phone,
      email,
      notes,
      shoot_date,
      terms_accepted: true,
      reference_paths,
    });
    return Response.json({ reference: booking.reference, deposit_amount: booking.deposit_amount });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Could not create booking.';
    return Response.json({ error: message }, { status: 400 });
  }
}