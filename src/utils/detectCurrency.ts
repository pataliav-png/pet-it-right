import type { Currency } from '../types';

const INDIA_TIME_ZONES = new Set(['Asia/Kolkata', 'Asia/Calcutta']);

/**
 * Pick the price currency from where the visitor is: rupees in India, US dollars elsewhere.
 * Uses the device's time zone (and, as a fallback, its language region), so no location
 * permission or outside service is needed.
 */
export function detectCurrency(): Currency {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (zone) return INDIA_TIME_ZONES.has(zone) ? 'INR' : 'USD';
  } catch {
    /* fall through to language check */
  }
  const langs = typeof navigator !== 'undefined' ? navigator.languages ?? [navigator.language] : [];
  return langs.some((l) => /-IN$/i.test(l)) ? 'INR' : 'USD';
}
