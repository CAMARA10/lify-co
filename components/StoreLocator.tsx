"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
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
  const couturiers = filtre ? tous.filter((c) => c.ville_id === filtre) : tous;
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
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <ul className="order-2 max-h-[34rem] space-y-3 overflow-y-auto pr-1 lg:order-1" aria-label="Liste des couturiers">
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
      <div className="order-1 h-80 overflow-hidden rounded-sm border border-line lg:order-2 lg:h-[34rem]">
        <MapView couturiers={couturiers} selectedId={selectedId} onSelect={setSelectedId} />
      </div>
      </div>
    </div>
  );
}
