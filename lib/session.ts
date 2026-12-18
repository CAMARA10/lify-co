import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export type Session = { r: "admin" } | { r: "pro"; id: string };

/** Un cookie par rôle : une session admin et une session couturier peuvent coexister. */
export type Role = Session["r"];
const COOKIES: Record<Role, string> = { admin: "lify_admin", pro: "lify_pro" };
const DUREE_S = 60 * 60 * 8; // 8 h

function secret(): string {
  const s = process.env.SESSION_SECRET || process.env.ADMIN_PASSWORD;
  if (s) return s;
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET ou ADMIN_PASSWORD doit être défini en production.");
  }
  return "dev-secret-local-uniquement";
}

function signer(corps: string): string {
  return createHmac("sha256", secret()).update(corps).digest("base64url");
}

export async function ouvrirSession(s: Session): Promise<void> {
  const exp = Math.floor(Date.now() / 1000) + DUREE_S;
  const corps = Buffer.from(JSON.stringify({ ...s, exp })).toString("base64url");
  (await cookies()).set(COOKIES[s.r], `${corps}.${signer(corps)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DUREE_S,
  });
}

export async function fermerSession(role: Role): Promise<void> {
  (await cookies()).delete(COOKIES[role]);
}

export async function lireSession(role: Role): Promise<Session | null> {
  const brut = (await cookies()).get(COOKIES[role])?.value;
  if (!brut) return null;
  const [corps, sig] = brut.split(".");
  if (!corps || !sig) return null;
  const attendu = signer(corps);
  const a = Buffer.from(sig);
  const b = Buffer.from(attendu);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(corps, "base64url").toString());
    if (typeof data.exp !== "number" || data.exp < Date.now() / 1000) return null;
    // Le rôle du cookie doit correspondre au cookie lu (pas de cookie pro lu comme admin).
    if (role === "admin" && data.r === "admin") return { r: "admin" };
    if (role === "pro" && data.r === "pro" && typeof data.id === "string") return { r: "pro", id: data.id };
  } catch {
    /* cookie illisible → pas de session */
  }
  return null;
}

/** À appeler au début de chaque page ET de chaque action admin. */
export async function exigerAdmin(): Promise<void> {
  const s = await lireSession("admin");
  if (s?.r !== "admin") redirect("/admin/login");
}

/** Retourne l'id du couturier connecté, sinon redirige vers la connexion pro. */
export async function exigerPro(): Promise<string> {
  const s = await lireSession("pro");
  if (s?.r !== "pro") redirect("/pro/connexion");
  return s.id;
}

/** Vérifie le mot de passe admin en temps constant. */
export function motDePasseAdminValide(saisie: string): boolean {
  const attendu = process.env.ADMIN_PASSWORD;
  if (!attendu) return false; // pas de mot de passe configuré → admin fermé
  const h = (x: string) => createHash("sha256").update(x).digest();
  return timingSafeEqual(h(saisie), h(attendu));
}
