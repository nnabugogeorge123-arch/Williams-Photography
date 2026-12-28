import 'server-only';
import { getBookingByReference, markDepositPaid } from './data';
import { isPaystackConfigured } from './config';
import { verifyTransaction } from './paystack';
import type { Booking } from './types';

/**
 * A booking is only confirmed after Paystack confirms the charge server-side.
 * Amount and currency are checked against the booking's own 70% deposit so a
 * tampered client cannot underpay.
 */
export async function confirmIfPaid(reference: string, paystackReference?: string | null): Promise<Booking | null> {
  const booking = await getBookingByReference(reference);
  if (!booking) return null;
  if (booking.status !== 'pending') return booking;
  if (!isPaystackConfigured) return booking;

  const ref = paystackReference || booking.paystack_reference;
  if (!ref) return booking;

  const result = await verifyTransaction(ref);
  if (result.paid && result.currency === 'NGN' && result.amountKobo >= booking.deposit_amount * 100) {
    return markDepositPaid(reference, result.reference);
  }
  return booking;
}