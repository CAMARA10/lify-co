"use server";

import { getRepo } from "@/lib/db";
import { autoriser } from "@/lib/ratelimit";
import { assurerVisiteurId, nouveauTraceId } from "@/lib/visiteur";
import type { LikeInfo } from "@/lib/types";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function couturierPublie(id: string) {
  if (!UUID.test(id)) return null;
  const c = await getRepo().getCouturierById(id);
  return c && c.statut === "publié" ? c : null;
}

export async function basculerLike(couturierId: string): Promise<LikeInfo | { erreur: string }> {
  const c = await couturierPublie(couturierId);
  if (!c) return { erreur: "Fiche introuvable." };
  const vid = await assurerVisiteurId();
  if (!autoriser(`like:${vid}`, 30, 60_000)) {
    return { erreur: "Trop d'actions, réessayez dans une minute." };
  }
  return getRepo().toggleLike(c.id, vid, nouveauTraceId());
}

export type EtatCommentaire = { ok: boolean; message: string } | null;

export async function ajouterCommentaire(
  _prev: EtatCommentaire,
  fd: FormData,
): Promise<EtatCommentaire> {
  // Champ piège invisible : un humain ne le remplit pas.
  if (String(fd.get("site_web") ?? "") !== "") return { ok: true, message: "Merci !" };

  const c = await couturierPublie(String(fd.get("couturier_id") ?? ""));
  if (!c) return { ok: false, message: "Fiche introuvable." };

  const auteur = String(fd.get("auteur") ?? "").trim();
  const texte = String(fd.get("texte") ?? "").trim();
  if (auteur.length < 2 || auteur.length > 60) {
    return { ok: false, message: "Indiquez un prénom (2 à 60 caractères)." };
  }
  if (texte.length < 5 || texte.length > 600) {
    return { ok: false, message: "Votre commentaire doit faire entre 5 et 600 caractères." };
  }

  const vid = await assurerVisiteurId();
  if (!autoriser(`com:${vid}`, 3, 10 * 60_000)) {
    return { ok: false, message: "Vous avez déjà envoyé plusieurs commentaires. Réessayez plus tard." };
  }

  await getRepo().addCommentaire({
    couturier_id: c.id,
    auteur,
    texte,
    visiteur_id: vid,
    trace_id: nouveauTraceId(),
  });
  return {
    ok: true,
    message: "Merci ! Votre commentaire sera visible après validation par l'équipe Lify&Co.",
  };
}
