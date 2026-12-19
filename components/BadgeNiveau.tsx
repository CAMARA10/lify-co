import type { ReactElement } from "react";

// Trois niveaux de recommandation, lisibles au premier regard : forme (icône), remplissage et couleur.
// Le coup de cœur est le seul aplat corail d'une fiche ; l'icône évite de dépendre de la couleur seule.
type Niveau = "sélection" | "recommandé" | "coup de cœur";

const STYLES: Record<Niveau, { classe: string; libelle: string; icone: ReactElement }> = {
  sélection: {
    classe: "border border-ink-soft text-ink",
    libelle: "Sélection",
    icone: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
  },
  recommandé: {
    classe: "bg-ink text-canvas",
    libelle: "Recommandé",
    icone: (
      <path d="M7 11v8H4v-8h3Zm0 0 4-7a2 2 0 0 1 2 2v3h5a2 2 0 0 1 2 2.3l-1 6A2 2 0 0 1 17 19H7" />
    ),
  },
  "coup de cœur": {
    classe: "bg-coral text-on-coral",
    libelle: "Coup de cœur",
    icone: (
      <path d="M19.5 12.6 12 20l-7.5-7.4a5 5 0 0 1 7.5-6.6 5 5 0 0 1 7.5 6.6Z" />
    ),
  },
};

export function niveauValide(n: string): Niveau {
  return n in STYLES ? (n as Niveau) : "sélection";
}

// Modificateur de cadre pour .tag-card (voir globals.css).
export function cadreNiveau(n: string): string {
  const v = niveauValide(n);
  return v === "coup de cœur" ? "tag-card--coeur" : v === "recommandé" ? "tag-card--recommande" : "";
}

export default function BadgeNiveau({ niveau, grand = false }: { niveau: string; grand?: boolean }) {
  const s = STYLES[niveauValide(niveau)];
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full font-semibold ${s.classe} ${
        grand ? "px-3 py-1 text-xs" : "px-2 py-0.5 text-[11px]"
      }`}
    >
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className={grand ? "h-4 w-4" : "h-3.5 w-3.5"}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {s.icone}
      </svg>
      {s.libelle}
    </span>
  );
}
