import { Currency } from '../types';

/** Format a dual-currency amount for display, e.g. ₹12,500 or $150. */
export function formatMoney(inr: number, usd: number, currency: Currency): string {
  return currency === 'INR' ? `₹${inr.toLocaleString('en-IN')}` : `$${usd.toLocaleString('en-US')}`;
}

/** Format a min–max range, e.g. ₹2,000 – ₹4,500. */
export function formatMoneyRange(
  inrMin: number,
  inrMax: number,
  usdMin: number,
  usdMax: number,
  currency: Currency
): string {
  return `${formatMoney(inrMin, usdMin, currency)} – ${formatMoney(inrMax, usdMax, currency)}`;
}
