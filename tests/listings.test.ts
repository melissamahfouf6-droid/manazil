import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { people, properties } from "@/data/catalog";
import { canEditProperty, canViewLead, canViewProperty } from "@/lib/access";
import { filterListings, parseFilters } from "@/lib/filters";
import { fromDisplay, toDisplay } from "@/lib/money";
import { createLead, updateLeadStatus } from "@/lib/repository";
import { getStore, resetStore } from "@/lib/store";

const layla = people[0];
const omar = people[1];
const noura = people[2];
const draft = properties.find((property) => property.publication === "draft")!;
const salmiya = properties[0];

describe("display currency", () => {
  it("converts for display and leaves the dinar amount as the filter basis", () => {
    expect(toDisplay(450, "USD")).toBe(1467);
    expect(toDisplay(450, "EUR")).toBe(1350);
    expect(toDisplay(450, "TRY")).toBe(50400);
    expect(toDisplay(10.5, "KWD")).toBe(10.5);
    expect(fromDisplay(1467, "USD")).toBeCloseTo(450, 6);
  });
});

describe("search filters", () => {
  const published = properties.filter((property) => property.publication === "published");

  it("reads the query string and ignores unknown values", () => {
    const filters = parseFilters({
      governorate: "hawalli",
      purpose: "rent",
      beds: "5",
      currency: "USD",
      type: "castle",
      min: "-4",
    });
    expect(filters.governorate).toBe("hawalli");
    expect(filters.purpose).toBe("rent");
    expect(filters.beds).toBe(5);
    expect(filters.currency).toBe("USD");
    expect(filters.type).toBeUndefined();
    expect(filters.min).toBeUndefined();
  });

  it("keeps a rent under a dollar ceiling and a villa at five bedrooms or more", () => {
    const hawalliRent = filterListings(
      published,
      parseFilters({ governorate: "hawalli", purpose: "rent", currency: "USD", max: "1500" }),
    );
    expect(hawalliRent.map((property) => property.city).sort()).toEqual(["salmiya"]);

    const large = filterListings(published, parseFilters({ beds: "5" }));
    expect(large.map((property) => property.city).sort()).toEqual(["bayan", "jahra"]);
  });
});

describe("who can see what", () => {
  it("matches the row level security matrix", () => {
    expect(canViewProperty(null, salmiya)).toBe(true);
    expect(canViewProperty(null, draft)).toBe(false);
    expect(canViewProperty(omar, draft)).toBe(false);
    expect(canViewProperty(layla, draft)).toBe(true);
    expect(canViewProperty(noura, draft)).toBe(true);
    expect(canEditProperty(layla, draft)).toBe(true);
    expect(canEditProperty(omar, draft)).toBe(false);
    expect(canEditProperty(noura, salmiya)).toBe(true);
    expect(canEditProperty(null, salmiya)).toBe(false);
  });

  it("routes a new inquiry to the listing agent and hides it from the other agent", async () => {
    resetStore();
    const created = await createLead({
      propertyId: salmiya.id,
      name: "Nada Saleh",
      email: "nada@example.com",
      phone: "",
      message: "Is the apartment available in December?",
    });
    expect(created.ok).toBe(true);
    const lead = getStore().leads.find((item) => item.email === "nada@example.com");
    expect(lead).toBeTruthy();
    if (!lead) return;
    expect(lead.agentId).toBe(layla.id);
    expect(lead.status).toBe("new");
    expect(canViewLead(null, lead)).toBe(false);
    expect(canViewLead(omar, lead)).toBe(false);
    expect(canViewLead(layla, lead)).toBe(true);
    expect(canViewLead(noura, lead)).toBe(true);
    expect((await updateLeadStatus(omar, lead.id, "contacted")).ok).toBe(false);
    expect((await updateLeadStatus(layla, lead.id, "viewing_scheduled")).ok).toBe(true);
    expect((await createLead({
      propertyId: draft.id,
      name: "Nada Saleh",
      email: "nada@example.com",
      phone: "",
      message: "I should not reach a draft.",
    })).ok).toBe(false);
  });
});

describe("checked-in policies", () => {
  it("names the visitor, agent, and admin rules in SQL", () => {
    const sql = readFileSync(
      path.join(process.cwd(), "supabase/migrations/20261202120000_listings_and_leads.sql"),
      "utf8",
    );
    for (const name of [
      "properties_select_published_or_owner",
      "properties_update_own",
      "leads_insert_on_published",
      "leads_select_assigned",
      "leads_update_assigned",
      "lead agent must match the listing agent",
      "agents may only change lead status",
    ]) {
      expect(sql).toContain(name);
    }
  });
});
