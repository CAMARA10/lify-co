"use client";

import { useState } from "react";

export default function ShareButtons({ titre }: { titre: string }) {
  const [copie, setCopie] = useState(false);

  const lien = () => window.location.href;
  const texte = `${titre} — Lify&Co, le guide des couturiers africains de confiance`;

  async function partager() {
    if (navigator.share) {
      try {
        await navigator.share({ title: titre, text: texte, url: lien() });
        return;
      } catch {
        /* annulé par l'utilisateur */
      }
    }
    copier();
  }
  async function copier() {
    try {
      await navigator.clipboard.writeText(lien());
      setCopie(true);
      setTimeout(() => setCopie(false), 2000);
    } catch {
      window.prompt("Copiez ce lien :", lien());
    }
  }
  function ouvrir(base: string) {
    window.open(base, "_blank", "noopener,noreferrer");
  }

  const btn = "rounded-full border border-line-strong bg-surface px-3 py-2 text-sm hover:border-accent";
  return (
    <div className="flex flex-wrap gap-2" aria-label="Partager cette fiche">
      <button type="button" className={btn} onClick={partager}>Partager</button>
      <button type="button" className={btn} onClick={() => ouvrir(`https://wa.me/?text=${encodeURIComponent(`${texte} ${lien()}`)}`)}>WhatsApp</button>
      <button type="button" className={btn} onClick={() => ouvrir(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(lien())}`)}>Facebook</button>
      <button type="button" className={btn} onClick={copier}>{copie ? "Lien copié ✓" : "Copier le lien"}</button>
    </div>
  );
}
