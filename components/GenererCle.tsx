"use client";

import { useActionState } from "react";
import { creerCle } from "@/app/actions/admin";
import type { EtatForm } from "@/app/actions/pro";
import { Etiquette, bouton, champ } from "./Champs";

export default function GenererCle({ couturiers }: { couturiers: { id: string; nom: string }[] }) {
  const [etat, action, enCours] = useActionState<EtatForm, FormData>(creerCle, null);
  return (
    <form action={action} className="space-y-3">
      <Etiquette label="Couturier">
        <select name="couturier_id" required defaultValue="" className={champ}>
          <option value="" disabled>Choisir…</option>
          {couturiers.map((c) => <option key={c.id} value={c.id}>{c.nom}</option>)}
        </select>
      </Etiquette>
      <Etiquette label="Libellé (ex. Abonnement annuel 2026)">
        <input name="libelle" maxLength={80} className={champ} />
      </Etiquette>
      <button disabled={enCours} className={bouton}>Générer une clé</button>
      {etat && !etat.ok && <p role="alert" className="text-sm text-red-700">{etat.message}</p>}
      {etat?.ok && (
        <div role="status" className="rounded-sm border border-thread/50 bg-thread/10 p-3">
          <p className="text-xs">Clé générée — copiez-la maintenant, elle ne sera plus affichée :</p>
          <p className="mt-1 select-all font-mono text-base">{etat.message}</p>
        </div>
      )}
    </form>
  );
}
