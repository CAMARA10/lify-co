/**
 * Données d'EXEMPLE (fictives) pour la démonstration au client.
 * Aucune de ces fiches ne correspond à un vrai professionnel : elles sont
 * marquées `demo: true` et signalées comme telles sur le site.
 * À remplacer par les 20 couturiers réellement sélectionnés.
 */
export const VILLES_SEED = [
  { nom: "Paris", slug: "paris", lat: 48.8566, lng: 2.3522 },
  { nom: "Aubervilliers", slug: "aubervilliers", lat: 48.9146, lng: 2.3834 },
] as const;

export type CouturierSeed = {
  slug: string;
  nom: string;
  ville: "paris" | "aubervilliers";
  quartier: string;
  lat: number;
  lng: number;
  tags: string[];
  description: string;
  contact: string;
  niveau: string;
  temoignages: { texte: string; auteur: string }[];
};

export const COUTURIERS_SEED: CouturierSeed[] = [
  {
    slug: "atelier-exemple-wax-18",
    nom: "Atelier Exemple Wax",
    ville: "paris",
    quartier: "Paris 18e — Château Rouge",
    lat: 48.8838,
    lng: 2.3499,
    tags: ["wax", "robes", "tenue de cérémonie"],
    description:
      "Fiche d'exemple. Atelier spécialisé dans la coupe du wax : robes ajustées, ensembles pagne et tenues de cérémonie. Prise de mesures sur rendez-vous, essayage intermédiaire systématique.",
    contact: "+33 6 00 00 00 01",
    niveau: "coup de cœur",
    temoignages: [
      {
        texte: "Exemple de témoignage : tissu respecté, délai tenu et finitions soignées.",
        auteur: "Cliente (exemple)",
      },
    ],
  },
  {
    slug: "maison-exemple-bazin-20",
    nom: "Maison Exemple Bazin",
    ville: "paris",
    quartier: "Paris 20e — Belleville",
    lat: 48.8722,
    lng: 2.3844,
    tags: ["bazin", "boubou", "homme"],
    description:
      "Fiche d'exemple. Spécialiste du bazin riche et du boubou brodé pour homme. Broderie réalisée sur place, devis détaillé avant toute découpe de tissu.",
    contact: "+33 6 00 00 00 02",
    niveau: "recommandé",
    temoignages: [],
  },
  {
    slug: "couture-exemple-mariage-11",
    nom: "Couture Exemple Mariage",
    ville: "paris",
    quartier: "Paris 11e — Oberkampf",
    lat: 48.8649,
    lng: 2.3796,
    tags: ["tenue de mariage", "wax", "sur mesure"],
    description:
      "Fiche d'exemple. Tenues de mariage et de cortège assorties, coordination de plusieurs invités. Planning de fabrication partagé avec la cliente.",
    contact: "+33 6 00 00 00 03",
    niveau: "recommandé",
    temoignages: [
      {
        texte: "Exemple de témoignage : cortège habillé de façon cohérente, retouches rapides.",
        auteur: "Mariée (exemple)",
      },
    ],
  },
  {
    slug: "studio-exemple-retouches-10",
    nom: "Studio Exemple Retouches",
    ville: "paris",
    quartier: "Paris 10e — Strasbourg Saint-Denis",
    lat: 48.8708,
    lng: 2.3547,
    tags: ["retouches", "wax", "ajustements"],
    description:
      "Fiche d'exemple. Retouches et ajustements de vêtements en tissus africains, y compris reprise de pièces anciennes.",
    contact: "+33 6 00 00 00 04",
    niveau: "sélection",
    temoignages: [],
  },
  {
    slug: "atelier-exemple-enfants-19",
    nom: "Atelier Exemple Enfants",
    ville: "paris",
    quartier: "Paris 19e — Stalingrad",
    lat: 48.8845,
    lng: 2.3703,
    tags: ["enfants", "wax", "tenue de fête"],
    description:
      "Fiche d'exemple. Tenues d'enfants et de fêtes de famille, coupes évolutives pour grandir avec l'enfant.",
    contact: "+33 6 00 00 00 05",
    niveau: "sélection",
    temoignages: [],
  },
  {
    slug: "atelier-exemple-pagne-aubervilliers",
    nom: "Atelier Exemple Pagne",
    ville: "aubervilliers",
    quartier: "Aubervilliers — Quatre-Chemins",
    lat: 48.9099,
    lng: 2.3834,
    tags: ["wax", "pagne", "ensembles"],
    description:
      "Fiche d'exemple. Ensembles en pagne et wax pour femme, fabrication à partir de tissus apportés par la cliente. Devis remis par écrit.",
    contact: "+33 6 00 00 00 06",
    niveau: "recommandé",
    temoignages: [
      {
        texte: "Exemple de témoignage : conseil honnête sur le métrage de tissu à acheter.",
        auteur: "Cliente (exemple)",
      },
    ],
  },
  {
    slug: "maison-exemple-bazin-aubervilliers",
    nom: "Maison Exemple Bazin Brodé",
    ville: "aubervilliers",
    quartier: "Aubervilliers — Centre",
    lat: 48.9146,
    lng: 2.3812,
    tags: ["bazin", "broderie", "homme"],
    description:
      "Fiche d'exemple. Bazin brodé main et machine, tenues d'homme pour cérémonies. Délai annoncé de trois semaines.",
    contact: "+33 6 00 00 00 07",
    niveau: "coup de cœur",
    temoignages: [],
  },
  {
    slug: "couture-exemple-sur-mesure-aubervilliers",
    nom: "Couture Exemple Sur Mesure",
    ville: "aubervilliers",
    quartier: "Aubervilliers — Fort d'Aubervilliers",
    lat: 48.9162,
    lng: 2.4032,
    tags: ["sur mesure", "robes", "wax"],
    description:
      "Fiche d'exemple. Créations sur mesure à partir de croquis ou de photos d'inspiration fournis par la cliente.",
    contact: "+33 6 00 00 00 08",
    niveau: "sélection",
    temoignages: [],
  },
];
