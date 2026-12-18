import type { Horaires } from "./horaires";

export type Statut = "brouillon" | "publié";
export type StatutCommentaire = "en_attente" | "publié" | "refusé";

export const NIVEAUX = ["sélection", "recommandé", "coup de cœur"] as const;

export type Ville = {
  id: string;
  nom: string;
  slug: string;
  /** Centre de la ville : position par défaut d'un couturier qui change de ville. */
  lat: number | null;
  lng: number | null;
};

export type Couturier = {
  id: string;
  slug: string;
  /** Nom de l'atelier / nom affiché de la fiche */
  nom: string;
  /** Identité du couturier (personne) */
  prenom: string | null;
  nom_famille: string | null;
  ville_id: string;
  quartier: string | null;
  /** Adresse précise affichée publiquement (facultative) : active le bouton « Itinéraire » */
  adresse: string | null;
  /** Horaires d'ouverture par jour ; null = non renseignés */
  horaires: Horaires | null;
  lat: number;
  lng: number;
  tags: string[];
  description: string | null;
  photos: string[];
  /** Lien YouTube ou Vimeo de la vidéo de présentation */
  video_url: string | null;
  contact: string | null;
  niveau_recommandation: string;
  statut: Statut;
  /** true = fiche d'exemple (données fictives), signalée comme telle sur le site */
  demo: boolean;
};

/** Champs modifiables d'une fiche (création / édition). */
export type CouturierInput = {
  nom: string;
  prenom: string | null;
  nom_famille: string | null;
  video_url: string | null;
  ville_id: string;
  quartier: string | null;
  adresse: string | null;
  horaires: Horaires | null;
  lat: number;
  lng: number;
  tags: string[];
  description: string | null;
  contact: string | null;
  niveau_recommandation: string;
  statut: Statut;
};

export type Temoignage = {
  id: string;
  couturier_id: string;
  texte: string;
  auteur: string | null;
};

export type Commentaire = {
  id: string;
  couturier_id: string;
  auteur: string;
  texte: string;
  statut: StatutCommentaire;
  trace_id: string;
  created_at: string;
};

export type Cle = {
  id: string;
  couturier_id: string;
  couturier_nom: string;
  libelle: string;
  actif: boolean;
  created_at: string;
};

export type LikeInfo = { count: number; liked: boolean };
