import {
  isCity,
  isCurrency,
  isGovernorate,
  isPropertyType,
  isPurpose,
  type Currency,
  type Property,
} from "@/lib/domain";
import { fromDisplay } from "@/lib/money";

export type SearchInput = Record<string, string | string[] | undefined>;

export type ListingFilters = {
  governorate?: Property["governorate"];
  city?: Property["city"];
  type?: Property["type"];
  purpose?: Property["purpose"];
  /** Exact bedroom count. 5 means five or more. */
  beds?: number;
  /** Inclusive bounds in the selected display currency. */
  min?: number;
  max?: number;
  currency: Currency;
};

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function positive(value: string | undefined) {
  if (!value || !/^\d+(\.\d+)?$/.test(value)) return undefined;
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) return undefined;
  return parsed;
}

export function parseFilters(input: SearchInput): ListingFilters {
  const governorateRaw = first(input.governorate) ?? "";
  const cityRaw = first(input.city) ?? "";
  const typeRaw = first(input.type) ?? "";
  const purposeRaw = first(input.purpose) ?? "";
  const currencyRaw = first(input.currency) ?? "";
  const bedsRaw = first(input.beds) ?? "";

  const beds = /^(0|1|2|3|4|5)$/.test(bedsRaw) ? Number(bedsRaw) : undefined;

  return {
    governorate: isGovernorate(governorateRaw) ? governorateRaw : undefined,
    city: isCity(cityRaw) ? cityRaw : undefined,
    type: isPropertyType(typeRaw) ? typeRaw : undefined,
    purpose: isPurpose(purposeRaw) ? purposeRaw : undefined,
    beds,
    min: positive(first(input.min)),
    max: positive(first(input.max)),
    currency: isCurrency(currencyRaw) ? currencyRaw : "KWD",
  };
}

export function filterListings(listings: Property[], filters: ListingFilters) {
  const minKwd =
    filters.min === undefined ? undefined : fromDisplay(filters.min, filters.currency);
  const maxKwd =
    filters.max === undefined ? undefined : fromDisplay(filters.max, filters.currency);

  return listings.filter((property) => {
    if (filters.governorate && property.governorate !== filters.governorate) return false;
    if (filters.city && property.city !== filters.city) return false;
    if (filters.type && property.type !== filters.type) return false;
    if (filters.purpose && property.purpose !== filters.purpose) return false;
    if (filters.beds !== undefined) {
      if (filters.beds >= 5) {
        if (property.bedrooms < 5) return false;
      } else if (property.bedrooms !== filters.beds) {
        return false;
      }
    }
    if (minKwd !== undefined && property.priceKwd < minKwd) return false;
    if (maxKwd !== undefined && property.priceKwd > maxKwd) return false;
    return true;
  });
}

export function filtersToQuery(filters: ListingFilters) {
  const params = new URLSearchParams();
  if (filters.governorate) params.set("governorate", filters.governorate);
  if (filters.city) params.set("city", filters.city);
  if (filters.type) params.set("type", filters.type);
  if (filters.purpose) params.set("purpose", filters.purpose);
  if (filters.beds !== undefined) params.set("beds", String(filters.beds));
  if (filters.min !== undefined) params.set("min", String(filters.min));
  if (filters.max !== undefined) params.set("max", String(filters.max));
  if (filters.currency !== "KWD") params.set("currency", filters.currency);
  return params;
}

export function activeFilterCount(filters: ListingFilters) {
  return [
    filters.governorate,
    filters.city,
    filters.type,
    filters.purpose,
    filters.beds,
    filters.min,
    filters.max,
  ].filter((value) => value !== undefined).length;
}
