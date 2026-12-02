import type { Lead, Person, Property } from "@/lib/domain";

/**
 * Application-side mirror of the policies in
 * supabase/migrations/20261202120000_listings_and_leads.sql.
 * Production enforcement is the SQL. This module is what the local
 * stand-in uses when Supabase credentials are not configured.
 */

export function canViewProperty(viewer: Person | null, property: Property) {
  if (property.publication === "published") return true;
  if (!viewer) return false;
  if (viewer.role === "admin") return true;
  return viewer.role === "agent" && viewer.id === property.agentId;
}

export function canEditProperty(viewer: Person | null, property: Property) {
  if (!viewer) return false;
  if (viewer.role === "admin") return true;
  return viewer.role === "agent" && viewer.id === property.agentId;
}

export function canViewLead(viewer: Person | null, lead: Lead) {
  if (!viewer) return false;
  if (viewer.role === "admin") return true;
  return viewer.role === "agent" && viewer.id === lead.agentId;
}
