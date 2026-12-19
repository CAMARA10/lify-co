"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Couturier, Ville } from "@/lib/types";

// Leaflet touche à `window` : la carte n'est rendue que côté navigateur (CSR).
const MapView = dynamic(() => import("./MapView"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center text-sm text-ink-soft">
      Chargement de la carte…
    </div>
  ),
});

/** Minuscules sans accents : « Châteaux » trouve « chateau ». */
const normaliser = (t: string) =>
  t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export default function StoreLocator({
  couturiers: tous,
  villeSlug,
  villes,
}: {
  couturiers: Couturier[];
  /** Page ville : toutes les fiches sont de cette ville. */
  villeSlug?: string;
  /** Accueil : plusieurs villes, avec filtre par ville. */
  villes?: Pick<Ville, "id" | "nom" | "slug">[];
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filtre, setFiltre] = useState<string | null>(null); // id de ville, null = toutes
  const [recherche, setRecherche] = useState("");

  // Index de recherche : nom, personne, quartier, adresse, ville, spécialités, description.
  const index = useMemo(
    () =>
      tous.map((c) => ({
        c,
        texte: normaliser(
          [
            c.nom,
            c.prenom,
            c.nom_famille,
            c.quartier,
            c.adresse,
            villes?.find((v) => v.id === c.ville_id)?.nom,
            c.tags.join(" "),
            c.description,
          ]
            .filter(Boolean)
            .join(" "),
        ),
      })),
    [tous, villes],
  );
  // Mémoïsé : la carte ne se recadre que si la liste affichée change vraiment.
  const couturiers = useMemo(() => {
    const mots = normaliser(recherche).split(/\s+/).filter(Boolean);
    return index
      .filter(({ c, texte }) => (!filtre || c.ville_id === filtre) && mots.every((m) => texte.includes(m)))
      .map(({ c }) => c);
  }, [index, filtre, recherche]);
  const slugDe = (c: Couturier) => villeSlug ?? villes?.find((v) => v.id === c.ville_id)?.slug ?? "";
  const choisir = (id: string | null) => {
    setFiltre(id);
    setSelectedId(null);
  };
  const refs = useRef<Record<string, HTMLLIElement | null>>({});

  // Sélection depuis la carte → la liste défile jusqu'à la fiche.
  useEffect(() => {
    if (selectedId) refs.current[selectedId]?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [selectedId]);

  return (
    <div>
      {villes && villes.length > 1 && (
        <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filtrer par ville">
          {[{ id: null, nom: "Toutes les villes" }, ...villes].map((v) => (
            <button
              key={v.id ?? "toutes"}
              type="button"
              onClick={() => choisir(v.id)}
              aria-pressed={filtre === v.id}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                filtre === v.id ? "border-coral bg-coral text-canvas" : "border-line text-ink hover:border-ink"
              }`}
            >
              {v.nom}
            </button>
          ))}
        </div>
      )}
      <p className="mb-3 text-xs text-ink-soft" role="status" aria-live="polite">
        {couturiers.length} couturier{couturiers.length > 1 ? "s" : ""}
        {recherche.trim() ? ` pour « ${recherche.trim()} »` : ""}
      </p>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <ul className="order-2 max-h-[34rem] space-y-3 overflow-y-auto pr-1 lg:order-1" aria-label="Liste des couturiers">
        {couturiers.length === 0 && (
          <li className="tag-card text-sm text-ink-soft">
            Aucun couturier ne correspond à cette recherche. Essayez un autre mot (wax, bazin, mariage…) ou effacez la recherche.
          </li>
        )}
        {couturiers.map((c, i) => {
          const actif = c.id === selectedId;
          return (
            <li key={c.id} ref={(el) => { refs.current[c.id] = el; }}>
              <div
                className={`tag-card cursor-pointer transition-colors ${actif ? "!border-accent bg-accent-soft/40" : "hover:border-accent"}`}
                onClick={() => setSelectedId(c.id)}
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-semibold">
                    <span className="mr-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-accent text-[11px] font-semibold text-canvas">{i + 1}</span>
                    {c.nom}
                  </h3>
                  <span className="shrink-0 rounded-sm bg-coral px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-canvas">
                    {c.niveau_recommandation}
                  </span>
                </div>
                {c.quartier && <p className="mt-1 text-xs text-ink-soft">{c.quartier}</p>}
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {c.tags.map((t) => (
                    <span key={t} className="rounded-full border border-line px-2 py-0.5 text-xs text-ink-soft">{t}</span>
                  ))}
                </div>
                <Link
                  href={`/${slugDe(c)}/${c.slug}`}
                  onClick={(e) => e.stopPropagation()}
                  className="mt-3 inline-block text-sm font-medium text-accent underline-offset-4 hover:underline"
                >
                  Voir la fiche →
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="relative order-1 h-96 overflow-hidden rounded-sm border border-line lg:order-2 lg:h-[34rem]">
          <form role="search" onSubmit={(e) => e.preventDefault()} className="absolute left-3 right-3 top-3 z-[1000]">
            <label htmlFor="recherche-couturier" className="sr-only">Rechercher un couturier</label>
            <svg aria-hidden viewBox="0 0 24 24" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              id="recherche-couturier"
              type="search"
              value={recherche}
              onChange={(e) => { setRecherche(e.target.value); setSelectedId(null); }}
              placeholder="Rechercher : wax, bazin, quartier…"
              autoComplete="off"
              enterKeyHint="search"
              style={{ outline: "none" }}
              className="w-full rounded-sm border border-ink bg-canvas py-3 shadow-[0_2px_8px_rgb(20_33_61/0.4)] pl-11 pr-10 text-sm text-ink placeholder:text-ink-soft focus:border-coral focus:ring-2 focus:ring-coral/40 [&::-webkit-search-cancel-button]:appearance-none"
            />
            {recherche && (
              <button
                type="button"
                onClick={() => { setRecherche(""); setSelectedId(null); }}
                aria-label="Effacer la recherche"
                className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center text-ink-soft hover:text-coral"
              >
                ✕
              </button>
            )}
          </form>
        <MapView couturiers={couturiers} selectedId={selectedId} onSelect={setSelectedId} />
      </div>
      </div>
    </div>
  );
}
