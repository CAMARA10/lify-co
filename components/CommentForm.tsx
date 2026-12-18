"use client";

import { useActionState } from "react";
import { ajouterCommentaire, type EtatCommentaire } from "@/app/actions/public";

export default function CommentForm({ couturierId }: { couturierId: string }) {
  const [etat, action, enCours] = useActionState<EtatCommentaire, FormData>(ajouterCommentaire, null);
  const champ = "w-full rounded-sm border border-line-strong bg-surface px-3 py-2 text-sm focus:border-accent focus:outline-none";
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="couturier_id" value={couturierId} />
      {/* Champ piège anti-robots, masqué pour les humains */}
      <div aria-hidden className="absolute -left-[9999px]">
        <label>Site web<input name="site_web" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <label className="block text-sm">
        Votre prénom
        <input name="auteur" required minLength={2} maxLength={60} className={`${champ} mt-1`} />
      </label>
      <label className="block text-sm">
        Votre commentaire
        <textarea name="texte" required minLength={5} maxLength={600} rows={3} className={`${champ} mt-1`} />
      </label>
      <button disabled={enCours} className="btn">
        {enCours ? "Envoi…" : "Publier mon commentaire"}
      </button>
      {etat && (
        <p role="status" className={`text-sm ${etat.ok ? "text-green-800" : "text-red-700"}`}>{etat.message}</p>
      )}
    </form>
  );
}
