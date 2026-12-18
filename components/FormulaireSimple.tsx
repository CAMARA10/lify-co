"use client";

import { useActionState } from "react";
import type { EtatForm } from "@/app/actions/pro";
import { Etiquette, Message, bouton, champ } from "./Champs";

/** Formulaire à un seul champ (mot de passe admin, clé de souscription). */
export default function FormulaireSimple({
  action,
  nom,
  label,
  type = "text",
  bouton: libelleBouton,
  placeholder,
}: {
  action: (prev: EtatForm, fd: FormData) => Promise<EtatForm>;
  nom: string;
  label: string;
  type?: string;
  bouton: string;
  placeholder?: string;
}) {
  const [etat, formAction, enCours] = useActionState<EtatForm, FormData>(action, null);
  return (
    <form action={formAction} className="space-y-3">
      <Etiquette label={label}>
        <input name={nom} type={type} required placeholder={placeholder} autoComplete="off" className={champ} />
      </Etiquette>
      <button disabled={enCours} className={bouton}>{enCours ? "Vérification…" : libelleBouton}</button>
      <Message etat={etat} />
    </form>
  );
}
