"use client";

import { useState, useTransition } from "react";
import { basculerLike } from "@/app/actions/public";

export default function LikeButton({
  couturierId,
  initial,
}: {
  couturierId: string;
  initial: { count: number; liked: boolean };
}) {
  const [etat, setEtat] = useState(initial);
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, demarrer] = useTransition();

  function cliquer() {
    setErreur(null);
    // Mise à jour immédiate, confirmée ensuite par le serveur.
    const avant = etat;
    setEtat({ liked: !avant.liked, count: avant.count + (avant.liked ? -1 : 1) });
    demarrer(async () => {
      const r = await basculerLike(couturierId);
      if ("erreur" in r) {
        setEtat(avant);
        setErreur(r.erreur);
      } else {
        setEtat(r);
      }
    });
  }

  return (
    <div>
      <button
        type="button"
        onClick={cliquer}
        disabled={enCours}
        aria-pressed={etat.liked}
        className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition-colors ${
          etat.liked ? "border-accent bg-accent text-on-coral" : "border-line-strong bg-surface hover:border-accent"
        }`}
      >
        <span aria-hidden>{etat.liked ? "♥" : "♡"}</span>
        {etat.liked ? "Vous aimez" : "J'aime"} · {etat.count}
      </button>
      {erreur && <p role="alert" className="mt-1 text-xs text-red-700">{erreur}</p>}
    </div>
  );
}
