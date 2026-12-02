"use server";

import { revalidatePath } from "next/cache";
import { people } from "@/data/catalog";
import { redirect } from "@/i18n/navigation";
import {
  createLead,
  getViewer,
  setPublication,
  updateLeadStatus,
} from "@/lib/repository";
import { clearLocalViewer, writeLocalViewer } from "@/lib/session";
import { createSupabaseServer, isSupabaseConfigured } from "@/lib/supabase";

export async function signIn(locale: string, formData: FormData) {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServer();
    const { error } = await supabase.auth.signInWithPassword({
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
    });
    if (error) redirect({ href: "/login?error=1", locale });
    redirect({ href: "/dashboard", locale });
  }

  const id = String(formData.get("actor") ?? "");
  if (!people.some((person) => person.id === id)) {
    redirect({ href: "/login", locale });
  }
  await writeLocalViewer(id);
  redirect({ href: "/dashboard", locale });
}

export async function signOut(locale: string) {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServer();
    await supabase.auth.signOut();
  } else {
    await clearLocalViewer();
  }
  redirect({ href: "/", locale });
}

export async function sendInquiry(
  locale: string,
  propertyId: string,
  formData: FormData,
) {
  const result = await createLead({
    propertyId,
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    message: String(formData.get("message") ?? ""),
  });
  const suffix = result.ok ? "sent=1" : `error=${result.code}`;
  redirect({ href: `/properties/${propertyId}?${suffix}`, locale });
}

export async function saveLeadStatus(locale: string, formData: FormData) {
  const viewer = await getViewer();
  const result = await updateLeadStatus(
    viewer,
    String(formData.get("id") ?? ""),
    String(formData.get("status") ?? ""),
  );
  revalidatePath(`/${locale}/dashboard`);
  redirect({
    href: result.ok ? "/dashboard?saved=status" : "/dashboard?error=forbidden",
    locale,
  });
}

export async function savePublication(locale: string, formData: FormData) {
  const viewer = await getViewer();
  const result = await setPublication(
    viewer,
    String(formData.get("id") ?? ""),
    String(formData.get("publication") ?? ""),
  );
  revalidatePath(`/${locale}/dashboard`);
  revalidatePath(`/${locale}`);
  redirect({
    href: result.ok ? "/dashboard" : "/dashboard?error=forbidden",
    locale,
  });
}
