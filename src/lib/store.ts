import { leads, properties } from "@/data/catalog";
import type { Lead, Property } from "@/lib/domain";

export type CatalogStore = {
  properties: Property[];
  leads: Lead[];
};

function holder() {
  return globalThis as typeof globalThis & { __manazilStore?: CatalogStore };
}

export function getStore() {
  const bag = holder();
  if (!bag.__manazilStore) {
    bag.__manazilStore = {
      properties: structuredClone(properties),
      leads: structuredClone(leads),
    };
  }
  return bag.__manazilStore;
}

export function resetStore() {
  holder().__manazilStore = {
    properties: structuredClone(properties),
    leads: structuredClone(leads),
  };
  return holder().__manazilStore!;
}
