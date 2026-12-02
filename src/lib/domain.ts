export const GOVERNORATES = [
  "capital",
  "hawalli",
  "farwaniya",
  "ahmadi",
  "jahra",
  "mubarak",
] as const;

export const PROPERTY_TYPES = ["apartment", "villa", "office", "land"] as const;
export const PURPOSES = ["sale", "rent"] as const;
export const PUBLICATIONS = ["draft", "published"] as const;
export const LEAD_STATUSES = [
  "new",
  "contacted",
  "viewing_scheduled",
  "closed",
] as const;
export const CURRENCIES = ["KWD", "USD", "EUR", "TRY"] as const;
export const ROLES = ["agent", "admin"] as const;

export type Governorate = (typeof GOVERNORATES)[number];
export type PropertyType = (typeof PROPERTY_TYPES)[number];
export type Purpose = (typeof PURPOSES)[number];
export type Publication = (typeof PUBLICATIONS)[number];
export type LeadStatus = (typeof LEAD_STATUSES)[number];
export type Currency = (typeof CURRENCIES)[number];
export type Role = (typeof ROLES)[number];

export const CITIES = {
  capital: ["kuwait-city", "sharq", "dasman"],
  hawalli: ["salmiya", "jabriya", "bayan"],
  farwaniya: ["jleeb", "khaitan"],
  ahmadi: ["fahaheel", "mangaf"],
  jahra: ["jahra"],
  mubarak: ["sabah-al-salem"],
} as const satisfies Record<Governorate, readonly string[]>;

export type City = (typeof CITIES)[Governorate][number];

export const ALL_CITIES: City[] = GOVERNORATES.flatMap(
  (governorate) => CITIES[governorate],
);

export type Person = {
  id: string;
  name: string;
  email: string;
  role: Role;
};

export type Property = {
  id: string;
  agentId: string;
  publication: Publication;
  purpose: Purpose;
  type: PropertyType;
  governorate: Governorate;
  city: City;
  bedrooms: number;
  baths: number;
  areaSqm: number;
  /** Stored amount. Display conversion never overwrites this. */
  priceKwd: number;
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  image: string;
};

export type Lead = {
  id: string;
  propertyId: string;
  agentId: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  status: LeadStatus;
  createdAt: string;
};

export function isGovernorate(value: string): value is Governorate {
  return (GOVERNORATES as readonly string[]).includes(value);
}

export function isPropertyType(value: string): value is PropertyType {
  return (PROPERTY_TYPES as readonly string[]).includes(value);
}

export function isPurpose(value: string): value is Purpose {
  return (PURPOSES as readonly string[]).includes(value);
}

export function isCurrency(value: string): value is Currency {
  return (CURRENCIES as readonly string[]).includes(value);
}

export function isLeadStatus(value: string): value is LeadStatus {
  return (LEAD_STATUSES as readonly string[]).includes(value);
}

export function isPublication(value: string): value is Publication {
  return (PUBLICATIONS as readonly string[]).includes(value);
}

export function isCity(value: string): value is City {
  return (ALL_CITIES as readonly string[]).includes(value);
}

export function governorateOf(city: City): Governorate {
  for (const governorate of GOVERNORATES) {
    if ((CITIES[governorate] as readonly string[]).includes(city)) {
      return governorate;
    }
  }
  return "capital";
}

export function titleOf(property: Property, locale: string) {
  return locale === "ar" ? property.titleAr : property.titleEn;
}

export function descriptionOf(property: Property, locale: string) {
  return locale === "ar" ? property.descriptionAr : property.descriptionEn;
}
