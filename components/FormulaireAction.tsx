"use client";

import { useActionState } from "react";
import type { EtatForm } from "@/app/actions/pro";
import { Message, bouton } from "./Champs";

/** Enveloppe client d'une action serveur retournant un message (enctype fichier pris en charge). */
export default function FormulaireAction({
  action,
  children,
  libelle,
  className = "space-y-4",
}: {
  action: (prev: EtatForm, fd: FormData) => Promise<EtatForm>;
  children: React.ReactNode;
  libelle: string;
  className?: string;
}) {
  const [etat, formAction, enCours] = useActionState<EtatForm, FormData>(action, null);
  return (
    <form action={formAction} className={className}>
      {children}
      <div className="flex items-center gap-3">
        <button disabled={enCours} className={bouton}>{enCours ? "Enregistrement…" : libelle}</button>
        <Message etat={etat} />
      </div>
    </form>
  );
}
