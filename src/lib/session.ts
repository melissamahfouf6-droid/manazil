import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { people } from "@/data/catalog";
import type { Person } from "@/lib/domain";

const COOKIE = "manazil_session";

function secret() {
  const holder = globalThis as typeof globalThis & { __manazilSecret?: string };
  if (!holder.__manazilSecret) {
    holder.__manazilSecret =
      process.env.SESSION_SECRET ?? randomBytes(32).toString("hex");
  }
  return holder.__manazilSecret;
}

function sign(id: string) {
  const mac = createHmac("sha256", secret()).update(id).digest("base64url");
  return `${id}.${mac}`;
}

function readId(token: string | undefined) {
  if (!token) return null;
  const split = token.lastIndexOf(".");
  if (split <= 0) return null;
  const id = token.slice(0, split);
  const mac = token.slice(split + 1);
  const expected = createHmac("sha256", secret()).update(id).digest("base64url");
  const given = Buffer.from(mac);
  const wanted = Buffer.from(expected);
  if (given.length !== wanted.length || !timingSafeEqual(given, wanted)) return null;
  return people.some((person) => person.id === id) ? id : null;
}

export async function readLocalViewer(): Promise<Person | null> {
  const store = await cookies();
  const id = readId(store.get(COOKIE)?.value);
  return people.find((person) => person.id === id) ?? null;
}

export async function writeLocalViewer(id: string) {
  const store = await cookies();
  store.set(COOKIE, sign(id), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function clearLocalViewer() {
  const store = await cookies();
  store.delete(COOKIE);
}
