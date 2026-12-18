"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Motif from "./Motif";

/**
 * Carrousel de photos tenant dans un cadre unique (ratio fixe, rien ne déborde).
 * Défilement natif par aimantation (swipe tactile fluide), flèches, pastilles et compteur.
 * Sans photo : motifs géométriques de remplacement.
 */
export default function Carrousel({ photos, nom, seed }: { photos: string[]; nom: string; seed: string }) {
  const piste = useRef<HTMLUListElement>(null);
  const [actif, setActif] = useState(0);
  const diapos: (string | null)[] = photos.length > 0 ? photos.slice(0, 6) : [null, null, null];
  const total = diapos.length;

  const aller = useCallback(
    (i: number) => {
      const el = piste.current;
      if (!el) return;
      const cible = Math.max(0, Math.min(total - 1, i));
      el.scrollTo({ left: cible * el.clientWidth, behavior: "smooth" });
    },
    [total],
  );

  useEffect(() => {
    const el = piste.current;
    if (!el) return;
    const onScroll = () => setActif(Math.round(el.scrollLeft / el.clientWidth));
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section
      aria-roledescription="carrousel"
      aria-label={`Photos de ${nom}`}
      className="relative overflow-hidden rounded-sm border border-line bg-surface"
    >
      <ul
        ref={piste}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") { e.preventDefault(); aller(actif + 1); }
          if (e.key === "ArrowLeft") { e.preventDefault(); aller(actif - 1); }
        }}
        className="carrousel-piste flex aspect-[4/3] w-full snap-x snap-mandatory overflow-x-auto sm:aspect-[16/10]"
      >
        {diapos.map((p, i) => (
          <li
            key={p ?? i}
            aria-roledescription="diapositive"
            aria-label={`${i + 1} sur ${total}`}
            className="h-full w-full shrink-0 snap-center"
          >
            {p ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={p}
                alt={`${nom} — photo ${i + 1}`}
                loading={i === 0 ? "eager" : "lazy"}
                draggable={false}
                className="h-full w-full object-cover"
              />
            ) : (
              <Motif seed={`${seed}-${i}`} className="h-full w-full" />
            )}
          </li>
        ))}
      </ul>

      {total > 1 && (
        <>
          <button
            type="button"
            onClick={() => aller(actif - 1)}
            disabled={actif === 0}
            aria-label="Photo précédente"
            className="carrousel-fleche left-3"
          >
            ←
          </button>
          <button
            type="button"
            onClick={() => aller(actif + 1)}
            disabled={actif === total - 1}
            aria-label="Photo suivante"
            className="carrousel-fleche right-3"
          >
            →
          </button>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/55 to-transparent px-4 pb-3 pt-8">
            <div className="pointer-events-auto flex gap-1.5">
              {diapos.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => aller(i)}
                  aria-label={`Aller à la photo ${i + 1}`}
                  aria-current={i === actif}
                  className={`h-1.5 rounded-full transition-all ${i === actif ? "w-6 bg-white" : "w-1.5 bg-white/60 hover:bg-white"}`}
                />
              ))}
            </div>
            <span className="text-[11px] font-semibold tracking-widest text-white">
              {actif + 1} / {total}
            </span>
          </div>
        </>
      )}
    </section>
  );
}
