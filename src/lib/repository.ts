import { people } from "@/data/catalog";
import { canEditProperty, canViewLead, canViewProperty } from "@/lib/access";
import {
  isLeadStatus,
  isPublication,
  type Lead,
  type LeadStatus,
  type Person,
  type Property,
  type Publication,
} from "@/lib/domain";
import { filterListings, type ListingFilters } from "@/lib/filters";
import { readLocalViewer } from "@/lib/session";
import { getStore } from "@/lib/store";
import { createSupabaseServer, isSupabaseConfigured } from "@/lib/supabase";

export type ActionResult = { ok: true } | { ok: false; code: string };

type PropertyRow = {
  id: string;
  agent_id: string;
  publication: Property["publication"];
  purpose: Property["purpose"];
  property_type: Property["type"];
  governorate: Property["governorate"];
  city: Property["city"];
  bedrooms: number;
  baths: number;
  area_sqm: number;
  price_kwd: number;
  title_en: string;
  title_ar: string;
  description_en: string;
  description_ar: string;
  image_path: string;
};

type LeadRow = {
  id: string;
  property_id: string;
  agent_id: string;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  status: Lead["status"];
  created_at: string;
};

function toProperty(row: PropertyRow): Property {
  return {
    id: row.id,
    agentId: row.agent_id,
    publication: row.publication,
    purpose: row.purpose,
    type: row.property_type,
    governorate: row.governorate,
    city: row.city,
    bedrooms: row.bedrooms,
    baths: row.baths,
    areaSqm: Number(row.area_sqm),
    priceKwd: Number(row.price_kwd),
    titleEn: row.title_en,
    titleAr: row.title_ar,
    descriptionEn: row.description_en,
    descriptionAr: row.description_ar,
    image: row.image_path,
  };
}

function toLead(row: LeadRow): Lead {
  return {
    id: row.id,
    propertyId: row.property_id,
    agentId: row.agent_id,
    name: row.name,
    email: row.email,
    phone: row.phone ?? "",
    message: row.message,
    status: row.status,
    createdAt: row.created_at,
  };
}

export async function getViewer(): Promise<Person | null> {
  if (!isSupabaseConfigured()) return readLocalViewer();
  const supabase = await createSupabaseServer();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, role")
    .eq("id", data.user.id)
    .maybeSingle();
  if (!profile) return null;
  return {
    id: profile.id,
    name: profile.full_name,
    email: data.user.email ?? "",
    role: profile.role,
  };
}

export async function listPublished(filters: ListingFilters) {
  if (!isSupabaseConfigured()) {
    const published = getStore().properties.filter(
      (property) => property.publication === "published",
    );
    return filterListings(published, filters);
  }
  const supabase = await createSupabaseServer();
  const { data, error } = await supabase
    .from("properties")
    .select("*")
    .eq("publication", "published");
  if (error) throw new Error(error.message);
  return filterListings((data as PropertyRow[]).map(toProperty), filters);
}

export async function getProperty(id: string, viewer: Person | null) {
  if (!isSupabaseConfigured()) {
    const property = getStore().properties.find((item) => item.id === id) ?? null;
    if (!property || !canViewProperty(viewer, property)) return null;
    return property;
  }
  const supabase = await createSupabaseServer();
  const { data, error } = await supabase
    .from("properties")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? toProperty(data as PropertyRow) : null;
}

export function agentName(agentId: string) {
  return people.find((person) => person.id === agentId)?.name ?? "";
}

export async function dashboardFor(viewer: Person | null) {
  if (!viewer) return { properties: [] as Property[], leads: [] as Lead[] };
  if (!isSupabaseConfigured()) {
    const store = getStore();
    return {
      properties: store.properties.filter((property) => canEditProperty(viewer, property)),
      leads: store.leads
        .filter((lead) => canViewLead(viewer, lead))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    };
  }
  const supabase = await createSupabaseServer();
  const propertiesQuery =
    viewer.role === "admin"
      ? supabase.from("properties").select("*")
      : supabase.from("properties").select("*").eq("agent_id", viewer.id);
  const leadsQuery =
    viewer.role === "admin"
      ? supabase.from("leads").select("*").order("created_at", { ascending: false })
      : supabase
          .from("leads")
          .select("*")
          .eq("agent_id", viewer.id)
          .order("created_at", { ascending: false });
  const [propertiesResult, leadsResult] = await Promise.all([
    propertiesQuery,
    leadsQuery,
  ]);
  if (propertiesResult.error) throw new Error(propertiesResult.error.message);
  if (leadsResult.error) throw new Error(leadsResult.error.message);
  return {
    properties: (propertiesResult.data as PropertyRow[]).map(toProperty),
    leads: (leadsResult.data as LeadRow[]).map(toLead),
  };
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function createLead(input: {
  propertyId: string;
  name: string;
  email: string;
  phone: string;
  message: string;
}): Promise<ActionResult> {
  const name = input.name.trim();
  const email = input.email.trim();
  const phone = input.phone.trim();
  const message = input.message.trim();
  if (name.length < 2 || name.length > 80) return { ok: false, code: "name" };
  if (!EMAIL.test(email) || email.length > 120) return { ok: false, code: "email" };
  if (phone && !/^[0-9+\s()-]{8,20}$/.test(phone)) return { ok: false, code: "phone" };
  if (message.length < 10 || message.length > 1000) return { ok: false, code: "message" };

  if (!isSupabaseConfigured()) {
    const store = getStore();
    const property = store.properties.find((item) => item.id === input.propertyId);
    if (!property || property.publication !== "published") {
      return { ok: false, code: "unpublished" };
    }
    store.leads.unshift({
      id: crypto.randomUUID(),
      propertyId: property.id,
      agentId: property.agentId,
      name,
      email,
      phone,
      message,
      status: "new",
      createdAt: new Date().toISOString(),
    });
    return { ok: true };
  }

  const supabase = await createSupabaseServer();
  const { data: property, error: propertyError } = await supabase
    .from("properties")
    .select("id, agent_id, publication")
    .eq("id", input.propertyId)
    .maybeSingle();
  if (propertyError) throw new Error(propertyError.message);
  if (!property || property.publication !== "published") {
    return { ok: false, code: "unpublished" };
  }
  const { error } = await supabase.from("leads").insert({
    property_id: property.id,
    agent_id: property.agent_id,
    name,
    email,
    phone: phone || null,
    message,
    status: "new",
  });
  if (error) return { ok: false, code: "rejected" };
  return { ok: true };
}

export async function updateLeadStatus(
  viewer: Person | null,
  leadId: string,
  status: string,
): Promise<ActionResult> {
  if (!isLeadStatus(status)) return { ok: false, code: "status" };
  if (!isSupabaseConfigured()) {
    const lead = getStore().leads.find((item) => item.id === leadId);
    if (!lead || !canViewLead(viewer, lead)) return { ok: false, code: "forbidden" };
    lead.status = status as LeadStatus;
    return { ok: true };
  }
  const supabase = await createSupabaseServer();
  const { data, error } = await supabase
    .from("leads")
    .update({ status })
    .eq("id", leadId)
    .select("id");
  if (error) return { ok: false, code: "forbidden" };
  if (!data || data.length === 0) return { ok: false, code: "forbidden" };
  return { ok: true };
}

export async function setPublication(
  viewer: Person | null,
  propertyId: string,
  publication: string,
): Promise<ActionResult> {
  if (!isPublication(publication)) return { ok: false, code: "publication" };
  if (!isSupabaseConfigured()) {
    const property = getStore().properties.find((item) => item.id === propertyId);
    if (!property || !canEditProperty(viewer, property)) {
      return { ok: false, code: "forbidden" };
    }
    property.publication = publication as Publication;
    return { ok: true };
  }
  const supabase = await createSupabaseServer();
  const { data, error } = await supabase
    .from("properties")
    .update({ publication })
    .eq("id", propertyId)
    .select("id");
  if (error) return { ok: false, code: "forbidden" };
  if (!data || data.length === 0) return { ok: false, code: "forbidden" };
  return { ok: true };
}
