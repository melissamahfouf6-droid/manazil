import type { Currency } from "@/lib/domain";

/**
 * How many units of the display currency equal 1 stored Kuwaiti dinar.
 * These rates are illustrative. They are applied at read time only.
 */
export const DISPLAY_RATES: Record<Currency, number> = {
  KWD: 1,
  USD: 3.26,
  EUR: 3,
  TRY: 112,
};

export function scaleOf(currency: Currency) {
  return currency === "KWD" ? 3 : 2;
}

/** Round half away from zero to the currency scale. Positive prices only. */
export function roundMoney(value: number, currency: Currency) {
  const factor = 10 ** scaleOf(currency);
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function toDisplay(priceKwd: number, currency: Currency) {
  return roundMoney(priceKwd * DISPLAY_RATES[currency], currency);
}

/** Convert a filter typed in the display currency back to stored dinars. */
export function fromDisplay(amount: number, currency: Currency) {
  return amount / DISPLAY_RATES[currency];
}

export function formatMoney(priceKwd: number, currency: Currency, locale: string) {
  const amount = toDisplay(priceKwd, currency);
  return new Intl.NumberFormat(locale === "ar" ? "ar-KW" : "en-KW", {
    style: "currency",
    currency,
    minimumFractionDigits: scaleOf(currency),
    maximumFractionDigits: scaleOf(currency),
  }).format(amount);
}
