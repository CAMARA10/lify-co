import { createHash, randomBytes } from "node:crypto";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sans 0/O/1/I

/** Génère une clé lisible : LIFY-XXXX-XXXX-XXXX-XXXX (80 bits d'entropie). */
export function genererCle(): string {
  const bytes = randomBytes(16);
  let brut = "";
  for (let i = 0; i < 16; i++) brut += ALPHABET[bytes[i] % ALPHABET.length];
  return `LIFY-${brut.match(/.{4}/g)!.join("-")}`;
}

export function normaliserCle(saisie: string): string {
  return saisie.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

/** Seul ce hash est stocké en base : la clé en clair n'est jamais conservée. */
export function hacherCle(saisie: string): string {
  return createHash("sha256").update(normaliserCle(saisie)).digest("hex");
}

export function slugify(texte: string): string {
  return texte
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}
