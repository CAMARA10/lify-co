import { createClient } from "@supabase/supabase-js";
import { genererCle, hacherCle, slugify } from "@/lib/cles";
import type { Commentaire, Couturier, Temoignage, Ville } from "@/lib/types";
import type { Repo } from "./repo";

const BUCKET = "photos";

/**
 * Accès Supabase côté SERVEUR uniquement, avec la clé service_role
 * (jamais exposée au navigateur : pas de préfixe NEXT_PUBLIC_).
 */
export function createSupabaseRepo(url: string, serviceKey: string): Repo {
  // Next.js regroupe les requêtes GET identiques d'un même rendu (même une réponse en erreur est mémorisée) :
  // sans identifiant unique, une reprise renverrait la même erreur sans jamais atteindre la base.
  let rid = 0;
  const fetchUnique: typeof fetch = (input, init) => {
    const headers = new Headers(init?.headers);
    headers.set("x-rid", String(++rid));
    return fetch(input, { ...init, headers, cache: "no-store" });
  };
  const sb = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: fetchUnique },
  });

  function lire<T>(contexte: string, res: { data: T | null; error: { message: string } | null }, repli: T): T {
    if (res.error) {
      console.warn(`[supabase] ${contexte} : ${res.error.message}`);
      return repli;
    }
    return res.data ?? repli;
  }
  /**
   * Lecture avec reprise : une erreur passagère de Supabase (projet gratuit réveillé, coupure réseau brève)
   * ne doit pas se transformer en « liste vide ». 3 essais espacés avant de se rabattre sur le repli.
   */
  async function lireR<T>(
    contexte: string,
    requete: () => PromiseLike<{ data: T | null; error: { message: string } | null }>,
    repli: T,
  ): Promise<T> {
    let res = await requete();
    for (let essai = 1; res.error && essai < 3; essai++) {
      console.warn(`[supabase] ${contexte} : ${res.error.message} (nouvel essai ${essai}/2)`);
      await new Promise((r) => setTimeout(r, 300 * essai));
      res = await requete();
    }
    return lire(contexte, res, repli);
  }
  function ecrire(contexte: string, error: { message: string } | null) {
    if (error) throw new Error(`[supabase] ${contexte} : ${error.message}`);
  }

  const repo: Repo = {
    mode: "supabase",

    async getVilles() {
      return lireR("villes", () => sb.from("villes").select("id, nom, slug, lat, lng").order("nom"), [] as Ville[]);
    },
    async getVilleBySlug(slug) {
      return lireR("ville", () => sb.from("villes").select("id, nom, slug, lat, lng").eq("slug", slug).maybeSingle(), null as Ville | null);
    },

    async listCouturiers(opts = {}) {
      return lireR(
        "couturiers",
        () => {
          let q = sb.from("couturiers").select("*").order("nom");
          if (opts.villeId) q = q.eq("ville_id", opts.villeId);
          if (opts.publishedOnly) q = q.eq("statut", "publié");
          return q;
        },
        [] as Couturier[],
      );
    },
    async getCouturierBySlug(villeId, slug) {
      return lireR("couturier", () => sb.from("couturiers").select("*").eq("ville_id", villeId).eq("slug", slug).maybeSingle(), null as Couturier | null);
    },
    async getCouturierById(id) {
      const res = await sb.from("couturiers").select("*").eq("id", id).maybeSingle();
      return lire("couturier", res, null as Couturier | null);
    },
    async createCouturier(input) {
      const base = slugify(input.nom) || "couturier";
      let slug = base;
      for (let n = 2; n < 50; n++) {
        const { data } = await sb.from("couturiers").select("id").eq("ville_id", input.ville_id).eq("slug", slug).maybeSingle();
        if (!data) break;
        slug = `${base}-${n}`;
      }
      const res = await sb.from("couturiers").insert({ ...input, slug }).select("*").single();
      ecrire("création couturier", res.error);
      return res.data as Couturier;
    },
    async updateCouturier(id, patch) {
      const { error } = await sb.from("couturiers").update(patch).eq("id", id);
      ecrire("mise à jour couturier", error);
    },

    async getTemoignages(couturierId) {
      return lire("témoignages", await sb.from("temoignages").select("id, couturier_id, texte, auteur").eq("couturier_id", couturierId), [] as Temoignage[]);
    },

    async likeInfo(couturierId, visiteurId) {
      const { count } = await sb.from("likes").select("*", { count: "exact", head: true }).eq("couturier_id", couturierId);
      let liked = false;
      if (visiteurId) {
        const { data } = await sb.from("likes").select("couturier_id").eq("couturier_id", couturierId).eq("visiteur_id", visiteurId).maybeSingle();
        liked = !!data;
      }
      return { count: count ?? 0, liked };
    },
    async toggleLike(couturierId, visiteurId, traceId) {
      const existant = await sb.from("likes").select("couturier_id").eq("couturier_id", couturierId).eq("visiteur_id", visiteurId).maybeSingle();
      if (existant.data) {
        const { error } = await sb.from("likes").delete().eq("couturier_id", couturierId).eq("visiteur_id", visiteurId);
        ecrire("retrait like", error);
      } else {
        const { error } = await sb.from("likes").insert({ couturier_id: couturierId, visiteur_id: visiteurId, trace_id: traceId });
        ecrire("ajout like", error);
      }
      return repo.likeInfo(couturierId, visiteurId);
    },

    async addCommentaire(input) {
      const { error } = await sb.from("commentaires").insert({ ...input, statut: "en_attente" });
      ecrire("ajout commentaire", error);
    },
    async listCommentairesPublies(couturierId) {
      const res = await sb.from("commentaires").select("id, couturier_id, auteur, texte, statut, trace_id, created_at").eq("couturier_id", couturierId).eq("statut", "publié").order("created_at", { ascending: false });
      return lire("commentaires", res, [] as Commentaire[]);
    },
    async listCommentairesParStatut(statut) {
      const res = await sb.from("commentaires").select("id, couturier_id, auteur, texte, statut, trace_id, created_at, couturiers(nom)").eq("statut", statut).order("created_at", { ascending: false });
      const rows = lire("commentaires", res, [] as unknown[]) as (Commentaire & { couturiers: { nom: string } | null })[];
      return rows.map(({ couturiers, ...c }) => ({ ...c, couturier_nom: couturiers?.nom ?? "—" }));
    },
    async setCommentaireStatut(id, statut) {
      const { error } = await sb.from("commentaires").update({ statut }).eq("id", id);
      ecrire("modération", error);
    },

    async createCle(couturierId, libelle) {
      const cle = genererCle();
      const { error } = await sb.from("cles_souscription").insert({ couturier_id: couturierId, libelle, cle_hash: hacherCle(cle) });
      ecrire("création clé", error);
      return cle;
    },
    async verifyCle(cle) {
      const { data } = await sb.from("cles_souscription").select("couturier_id").eq("cle_hash", hacherCle(cle)).eq("actif", true).maybeSingle();
      return data?.couturier_id ?? null;
    },
    async listCles() {
      const res = await sb.from("cles_souscription").select("id, couturier_id, libelle, actif, created_at, couturiers(nom)").order("created_at", { ascending: false });
      const rows = lire("clés", res, [] as unknown[]) as { id: string; couturier_id: string; libelle: string; actif: boolean; created_at: string; couturiers: { nom: string } | null }[];
      return rows.map(({ couturiers, ...c }) => ({ ...c, couturier_nom: couturiers?.nom ?? "—" }));
    },
    async revokeCle(id) {
      const { error } = await sb.from("cles_souscription").update({ actif: false }).eq("id", id);
      ecrire("révocation clé", error);
    },

    async uploadPhoto(couturierId, file) {
      const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
      const chemin = `${couturierId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await sb.storage.from(BUCKET).upload(chemin, await file.arrayBuffer(), { contentType: file.type, upsert: false });
      ecrire("upload photo", error);
      return sb.storage.from(BUCKET).getPublicUrl(chemin).data.publicUrl;
    },
  };
  return repo;
}
