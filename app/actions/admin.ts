"use server";

import { lireHoraires } from "@/lib/horaires";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getRepo } from "@/lib/db";
import { autoriser } from "@/lib/ratelimit";
import {
  exigerAdmin,
  fermerSession,
  motDePasseAdminValide,
  ouvrirSession,
} from "@/lib/session";
import { NIVEAUX, type CouturierInput, type StatutCommentaire } from "@/lib/types";
import { analyserVideo } from "@/lib/video";
import type { EtatForm } from "./pro";

export async function connexionAdmin(_prev: EtatForm, fd: FormData): Promise<EtatForm> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "inconnue";
  if (!autoriser(`admin-login:${ip}`, 6, 10 * 60_000)) {
    return { ok: false, message: "Trop de tentatives. Réessayez dans quelques minutes." };
  }
  if (!process.env.ADMIN_PASSWORD) {
    return { ok: false, message: "Back office fermé : ADMIN_PASSWORD n'est pas configuré." };
  }
  if (!motDePasseAdminValide(String(fd.get("mot_de_passe") ?? ""))) {
    return { ok: false, message: "Mot de passe incorrect." };
  }
  await ouvrirSession({ r: "admin" });
  redirect("/admin");
}

export async function deconnexionAdmin() {
  await fermerSession("admin");
  redirect("/admin/login");
}

function lireCouturier(fd: FormData): { input?: CouturierInput; erreur?: string } {
  const nom = String(fd.get("nom") ?? "").trim();
  const ville_id = String(fd.get("ville_id") ?? "");
  const lat = Number(String(fd.get("lat") ?? "").replace(",", "."));
  const lng = Number(String(fd.get("lng") ?? "").replace(",", "."));
  const niveau = String(fd.get("niveau_recommandation") ?? "");
  const statut = fd.get("statut") === "publié" ? "publié" : "brouillon";
  if (nom.length < 2 || nom.length > 100) return { erreur: "Le nom est obligatoire (2 à 100 caractères)." };
  if (!ville_id) return { erreur: "Choisissez une ville." };
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) return { erreur: "Latitude invalide." };
  if (!Number.isFinite(lng) || lng < -180 || lng > 180) return { erreur: "Longitude invalide." };
  if (!(NIVEAUX as readonly string[]).includes(niveau)) return { erreur: "Niveau de recommandation invalide." };
  const video = String(fd.get("video_url") ?? "").trim();
  if (video && !analyserVideo(video)) return { erreur: "Lien vidéo non reconnu : collez un lien YouTube ou Vimeo." };
  const h = lireHoraires(fd);
  if ("erreur" in h) return { erreur: h.erreur };
  const tags = [
    ...new Set(
      String(fd.get("tags") ?? "")
        .split(",")
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean),
    ),
  ].slice(0, 8);
  return {
    input: {
      nom,
      prenom: String(fd.get("prenom") ?? "").trim().slice(0, 60) || null,
      nom_famille: String(fd.get("nom_famille") ?? "").trim().slice(0, 60) || null,
      video_url: video || null,
      ville_id,
      quartier: String(fd.get("quartier") ?? "").trim().slice(0, 80) || null,
      adresse: String(fd.get("adresse") ?? "").trim().slice(0, 160) || null,
      horaires: h.horaires,
      lat,
      lng,
      tags,
      description: String(fd.get("description") ?? "").trim().slice(0, 1500) || null,
      contact: String(fd.get("contact") ?? "").trim().slice(0, 40) || null,
      niveau_recommandation: niveau,
      statut,
    },
  };
}

export async function enregistrerCouturier(_prev: EtatForm, fd: FormData): Promise<EtatForm> {
  await exigerAdmin();
  const { input, erreur } = lireCouturier(fd);
  if (!input) return { ok: false, message: erreur! };
  const repo = getRepo();
  const id = String(fd.get("id") ?? "");
  let cible: string;
  if (id) {
    await repo.updateCouturier(id, input);
    cible = id;
  } else {
    cible = (await repo.createCouturier(input)).id;
  }
  revalidatePath("/", "layout");
  redirect(`/admin?enregistre=${cible}`);
}

export async function creerCle(_prev: EtatForm, fd: FormData): Promise<EtatForm> {
  await exigerAdmin();
  const couturierId = String(fd.get("couturier_id") ?? "");
  const libelle = String(fd.get("libelle") ?? "").trim().slice(0, 80) || "Abonnement";
  if (!couturierId) return { ok: false, message: "Choisissez un couturier." };
  const cle = await getRepo().createCle(couturierId, libelle);
  revalidatePath("/admin/cles");
  // La clé en clair n'est montrée qu'ici, une seule fois.
  return { ok: true, message: cle };
}

export async function revoquerCle(fd: FormData) {
  await exigerAdmin();
  await getRepo().revokeCle(String(fd.get("id") ?? ""));
  revalidatePath("/admin/cles");
}

export async function modererCommentaire(fd: FormData) {
  await exigerAdmin();
  const statut = String(fd.get("statut") ?? "") as StatutCommentaire;
  if (statut !== "publié" && statut !== "refusé") return;
  await getRepo().setCommentaireStatut(String(fd.get("id") ?? ""), statut);
  revalidatePath("/admin/commentaires");
  revalidatePath("/", "layout");
}
