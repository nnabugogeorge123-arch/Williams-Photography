export function formatNaira(amount: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function depositFor(totalPrice: number): number {
  return Math.round(totalPrice * 0.7);
}

export function balanceFor(totalPrice: number): number {
  return totalPrice - depositFor(totalPrice);
}