import type {
  Cle,
  Commentaire,
  Couturier,
  CouturierInput,
  LikeInfo,
  StatutCommentaire,
  Temoignage,
  Ville,
} from "@/lib/types";

/**
 * Contrat unique d'accès aux données.
 * Deux implémentations : Supabase (production) et mémoire (démo locale sans base).
 */
export interface Repo {
  mode: "demo" | "supabase";

  getVilles(): Promise<Ville[]>;
  getVilleBySlug(slug: string): Promise<Ville | null>;

  listCouturiers(opts?: {
    villeId?: string;
    publishedOnly?: boolean;
  }): Promise<Couturier[]>;
  getCouturierBySlug(villeId: string, slug: string): Promise<Couturier | null>;
  getCouturierById(id: string): Promise<Couturier | null>;
  createCouturier(input: CouturierInput): Promise<Couturier>;
  updateCouturier(
    id: string,
    patch: Partial<CouturierInput> & { photos?: string[]; slug?: string },
  ): Promise<void>;

  getTemoignages(couturierId: string): Promise<Temoignage[]>;

  likeInfo(couturierId: string, visiteurId: string | null): Promise<LikeInfo>;
  toggleLike(
    couturierId: string,
    visiteurId: string,
    traceId: string,
  ): Promise<LikeInfo>;

  addCommentaire(input: {
    couturier_id: string;
    auteur: string;
    texte: string;
    visiteur_id: string;
    trace_id: string;
  }): Promise<void>;
  listCommentairesPublies(couturierId: string): Promise<Commentaire[]>;
  listCommentairesParStatut(
    statut: StatutCommentaire,
  ): Promise<(Commentaire & { couturier_nom: string })[]>;
  setCommentaireStatut(id: string, statut: StatutCommentaire): Promise<void>;

  /** Crée une clé de souscription ; retourne la clé EN CLAIR (affichée une seule fois). */
  createCle(couturierId: string, libelle: string): Promise<string>;
  /** Retourne l'id du couturier si la clé est valide et active. */
  verifyCle(cleEnClair: string): Promise<string | null>;
  listCles(): Promise<Cle[]>;
  revokeCle(id: string): Promise<void>;

  /** Téléverse une photo et retourne son URL publique. */
  uploadPhoto(couturierId: string, file: File): Promise<string>;
}
