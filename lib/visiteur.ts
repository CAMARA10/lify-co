import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "lify_vid";

/** Identifiant visiteur anonyme (UUID v4) : lecture seule, pour les pages. */
export async function lireVisiteurId(): Promise<string | null> {
  const v = (await cookies()).get(COOKIE)?.value;
  return v && /^[0-9a-f-]{36}$/.test(v) ? v : null;
}

/** Lit ou crée l'identifiant visiteur (uniquement depuis une action serveur). */
export async function assurerVisiteurId(): Promise<string> {
  const existant = await lireVisiteurId();
  if (existant) return existant;
  const id = randomUUID();
  (await cookies()).set(COOKIE, id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return id;
}

/** Identifiant de traçage : trace-{horodatage}-{uuid court}. */
export function nouveauTraceId(): string {
  return `trace-${Date.now()}-${randomUUID().slice(0, 8)}`;
}
