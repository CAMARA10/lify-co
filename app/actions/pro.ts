"use server";

import { lireHoraires } from "@/lib/horaires";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getRepo } from "@/lib/db";
import { autoriser } from "@/lib/ratelimit";
import { exigerPro, fermerSession, ouvrirSession } from "@/lib/session";
import { analyserVideo } from "@/lib/video";

export type EtatForm = { ok: boolean; message: string } | null;

export async function connexionPro(_prev: EtatForm, fd: FormData): Promise<EtatForm> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "inconnue";
  if (!autoriser(`pro-login:${ip}`, 8, 10 * 60_000)) {
    return { ok: false, message: "Trop de tentatives. Réessayez dans quelques minutes." };
  }
  const saisie = String(fd.get("cle") ?? "");
  if (saisie.length > 80) return { ok: false, message: "Clé invalide." };
  const id = await getRepo().verifyCle(saisie);
  if (!id) return { ok: false, message: "Clé invalide ou révoquée." };
  await ouvrirSession({ r: "pro", id });
  redirect("/pro");
}

export async function deconnexionPro() {
  await fermerSession("pro");
  redirect("/pro/connexion");
}

const MAX_PHOTOS = 6;
const MAX_OCTETS = 3 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

/** Petit décalage déterministe (≈ 500 m) pour ne pas empiler tous les couturiers sur le même point. */
function decalage(id: string): [number, number] {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return [((h % 1000) / 1000 - 0.5) * 0.01, (((h >>> 10) % 1000) / 1000 - 0.5) * 0.014];
}

function nettoyerTags(brut: string): string[] {
  return [
    ...new Set(
      brut
        .split(",")
        .map((t) => t.trim().toLowerCase())
        .filter((t) => t.length > 0 && t.length <= 30),
    ),
  ].slice(0, 8);
}

/** Le couturier ne modifie que ses infos pratiques ; la description éditoriale reste à Lify&Co. */
export async function enregistrerFichePro(_prev: EtatForm, fd: FormData): Promise<EtatForm> {
  const id = await exigerPro();
  const repo = getRepo();
  const c = await repo.getCouturierById(id);
  if (!c) return { ok: false, message: "Fiche introuvable." };

  const contact = String(fd.get("contact") ?? "").trim().slice(0, 40);
  const quartier = String(fd.get("quartier") ?? "").trim().slice(0, 80);
  const prenom = String(fd.get("prenom") ?? "").trim().slice(0, 60);
  const nomFamille = String(fd.get("nom_famille") ?? "").trim().slice(0, 60);
  if (prenom.length < 2 || nomFamille.length < 2) {
    return { ok: false, message: "Indiquez votre prénom et votre nom." };
  }
  const tags = nettoyerTags(String(fd.get("tags") ?? ""));
  if (tags.length === 0) return { ok: false, message: "Indiquez au moins une spécialité." };

  const video = String(fd.get("video_url") ?? "").trim();
  if (video && !analyserVideo(video)) {
    return { ok: false, message: "Lien vidéo non reconnu : collez un lien YouTube ou Vimeo." };
  }

  const h = lireHoraires(fd);
  if ("erreur" in h) return { ok: false, message: h.erreur };
  const adresse = String(fd.get("adresse") ?? "").trim().slice(0, 160);

  const villes = await repo.getVilles();
  const cible = villes.find((v) => v.id === String(fd.get("ville_id") ?? ""));
  if (!cible) return { ok: false, message: "Choisissez votre ville." };

  const photos = [...c.photos];
  const retirer = new Set(fd.getAll("retirer").map(String));
  const gardees = photos.filter((p) => !retirer.has(p));

  const fichier = fd.get("photo");
  if (fichier instanceof File && fichier.size > 0) {
    if (!TYPES.includes(fichier.type)) {
      return { ok: false, message: "Format de photo non accepté (JPEG, PNG ou WebP)." };
    }
    if (fichier.size > MAX_OCTETS) {
      return { ok: false, message: "Photo trop lourde (3 Mo maximum)." };
    }
    if (gardees.length >= MAX_PHOTOS) {
      return { ok: false, message: `${MAX_PHOTOS} photos maximum : retirez-en une d'abord.` };
    }
    try {
      gardees.push(await repo.uploadPhoto(id, fichier));
    } catch (e) {
      return { ok: false, message: e instanceof Error ? e.message : "Échec du téléversement." };
    }
  }

  const patch: Parameters<typeof repo.updateCouturier>[1] = {
    prenom,
    nom_famille: nomFamille,
    contact: contact || null,
    quartier: quartier || null,
    adresse: adresse || null,
    horaires: h.horaires,
    tags,
    photos: gardees,
    video_url: video || null,
  };

  // Changement de ville : nouvelle adresse de fiche (slug unique dans la ville) et position par défaut au centre de la ville.
  const changeDeVille = cible.id !== c.ville_id;
  if (changeDeVille) {
    if (cible.lat == null || cible.lng == null) {
      return { ok: false, message: "Cette ville n'est pas encore configurée. Contactez Lify&Co." };
    }
    let slug = c.slug;
    for (let n = 2; n < 50 && (await repo.getCouturierBySlug(cible.id, slug)); n++) {
      slug = `${c.slug}-${n}`;
    }
    const [dLat, dLng] = decalage(c.id);
    Object.assign(patch, { ville_id: cible.id, slug, lat: cible.lat + dLat, lng: cible.lng + dLng });
  }

  await repo.updateCouturier(id, patch);

  const ancienne = villes.find((v) => v.id === c.ville_id);
  for (const v of [ancienne, cible]) {
    if (v) revalidatePath(`/${v.slug}`);
  }
  revalidatePath("/", "layout");
  return {
    ok: true,
    message: changeDeVille
      ? "Fiche mise à jour. Votre ville a changé : Lify&Co précisera votre position exacte sur la carte."
      : "Fiche mise à jour.",
  };
}
