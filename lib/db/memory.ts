import { randomUUID } from "node:crypto";
import { genererCle, hacherCle, slugify } from "@/lib/cles";
import { COUTURIERS_SEED, VILLES_SEED } from "@/lib/seed";
import type {
  Cle,
  Commentaire,
  Couturier,
  Temoignage,
  Ville,
} from "@/lib/types";
import type { Repo } from "./repo";

type Store = {
  villes: Ville[];
  couturiers: Couturier[];
  temoignages: Temoignage[];
  commentaires: (Commentaire & { visiteur_id: string })[];
  likes: { couturier_id: string; visiteur_id: string }[];
  cles: (Cle & { cle_hash: string })[];
};

/** Clé de démonstration, valable uniquement en mode démo (sans Supabase). */
export const CLE_DEMO = "LIFY-DEMO-0000-0000-0001";

function creerStore(): Store {
  const villes: Ville[] = VILLES_SEED.map((v) => ({ id: randomUUID(), ...v }));
  const couturiers: Couturier[] = [];
  const temoignages: Temoignage[] = [];
  for (const s of COUTURIERS_SEED) {
    const ville = villes.find((v) => v.slug === s.ville)!;
    const id = randomUUID();
    couturiers.push({
      id,
      slug: s.slug,
      nom: s.nom,
      prenom: null,
      nom_famille: null,
      video_url: null,
      adresse: null,
      horaires: { lun: { o: "10:00", f: "18:00" }, mar: { o: "10:00", f: "18:00" }, mer: { o: "10:00", f: "18:00" }, jeu: { o: "10:00", f: "18:00" }, ven: { o: "10:00", f: "18:00" }, sam: { o: "10:00", f: "16:00" } },
      ville_id: ville.id,
      quartier: s.quartier,
      lat: s.lat,
      lng: s.lng,
      tags: s.tags,
      description: s.description,
      photos: [],
      contact: s.contact,
      niveau_recommandation: s.niveau,
      statut: "publié",
      demo: true,
    });
    for (const t of s.temoignages) {
      temoignages.push({ id: randomUUID(), couturier_id: id, ...t });
    }
  }
  const premier = couturiers[0];
  return {
    villes,
    couturiers,
    temoignages,
    commentaires: [],
    likes: [],
    cles: [
      {
        id: randomUUID(),
        couturier_id: premier.id,
        couturier_nom: premier.nom,
        libelle: "Clé de démonstration",
        actif: true,
        created_at: new Date().toISOString(),
        cle_hash: hacherCle(CLE_DEMO),
      },
    ],
  };
}

const g = globalThis as unknown as { __lifyStore?: Store };
function store(): Store {
  return (g.__lifyStore ??= creerStore());
}

export function createMemoryRepo(): Repo {
  return {
    mode: "demo",

    async getVilles() {
      return [...store().villes];
    },
    async getVilleBySlug(slug) {
      return store().villes.find((v) => v.slug === slug) ?? null;
    },

    async listCouturiers(opts = {}) {
      return store()
        .couturiers.filter(
          (c) =>
            (!opts.villeId || c.ville_id === opts.villeId) &&
            (!opts.publishedOnly || c.statut === "publié"),
        )
        .map((c) => ({ ...c }));
    },
    async getCouturierBySlug(villeId, slug) {
      const c = store().couturiers.find(
        (x) => x.ville_id === villeId && x.slug === slug,
      );
      return c ? { ...c } : null;
    },
    async getCouturierById(id) {
      const c = store().couturiers.find((x) => x.id === id);
      return c ? { ...c } : null;
    },
    async createCouturier(input) {
      const s = store();
      const base = slugify(input.nom) || "couturier";
      let slug = base;
      let n = 2;
      while (s.couturiers.some((c) => c.ville_id === input.ville_id && c.slug === slug)) {
        slug = `${base}-${n++}`;
      }
      const c: Couturier = {
        id: randomUUID(),
        slug,
        photos: [],
        demo: false,
        ...input,
      };
      s.couturiers.push(c);
      return { ...c };
    },
    async updateCouturier(id, patch) {
      const c = store().couturiers.find((x) => x.id === id);
      if (!c) throw new Error("Couturier introuvable");
      Object.assign(c, patch);
    },

    async getTemoignages(couturierId) {
      return store().temoignages.filter((t) => t.couturier_id === couturierId);
    },

    async likeInfo(couturierId, visiteurId) {
      const l = store().likes.filter((x) => x.couturier_id === couturierId);
      return {
        count: l.length,
        liked: !!visiteurId && l.some((x) => x.visiteur_id === visiteurId),
      };
    },
    async toggleLike(couturierId, visiteurId) {
      const s = store();
      const i = s.likes.findIndex(
        (x) => x.couturier_id === couturierId && x.visiteur_id === visiteurId,
      );
      if (i >= 0) s.likes.splice(i, 1);
      else s.likes.push({ couturier_id: couturierId, visiteur_id: visiteurId });
      return this.likeInfo(couturierId, visiteurId);
    },

    async addCommentaire(input) {
      store().commentaires.push({
        id: randomUUID(),
        statut: "en_attente",
        created_at: new Date().toISOString(),
        ...input,
      });
    },
    async listCommentairesPublies(couturierId) {
      return store()
        .commentaires.filter(
          (c) => c.couturier_id === couturierId && c.statut === "publié",
        )
        .sort((a, b) => b.created_at.localeCompare(a.created_at));
    },
    async listCommentairesParStatut(statut) {
      const s = store();
      return s.commentaires
        .filter((c) => c.statut === statut)
        .map((c) => ({
          ...c,
          couturier_nom:
            s.couturiers.find((x) => x.id === c.couturier_id)?.nom ?? "—",
        }))
        .sort((a, b) => b.created_at.localeCompare(a.created_at));
    },
    async setCommentaireStatut(id, statut) {
      const c = store().commentaires.find((x) => x.id === id);
      if (c) c.statut = statut;
    },

    async createCle(couturierId, libelle) {
      const s = store();
      const c = s.couturiers.find((x) => x.id === couturierId);
      if (!c) throw new Error("Couturier introuvable");
      const cle = genererCle();
      s.cles.push({
        id: randomUUID(),
        couturier_id: couturierId,
        couturier_nom: c.nom,
        libelle,
        actif: true,
        created_at: new Date().toISOString(),
        cle_hash: hacherCle(cle),
      });
      return cle;
    },
    async verifyCle(cle) {
      const h = hacherCle(cle);
      return store().cles.find((c) => c.actif && c.cle_hash === h)?.couturier_id ?? null;
    },
    async listCles() {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      return store().cles.map(({ cle_hash, ...c }) => c);
    },
    async revokeCle(id) {
      const c = store().cles.find((x) => x.id === id);
      if (c) c.actif = false;
    },

    async uploadPhoto() {
      throw new Error(
        "Le téléversement de photos nécessite Supabase Storage (indisponible en mode démo).",
      );
    },
  };
}
