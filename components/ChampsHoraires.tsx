import { JOURS, type Horaires } from "@/lib/horaires";

/** Saisie des horaires : une ligne par jour, deux heures ; les deux vides = fermé. Composant serveur, sans état. */
export default function ChampsHoraires({ valeur }: { valeur: Horaires | null }) {
  return (
    <fieldset>
      <legend className="mb-1 text-sm text-ink-soft">Horaires d’ouverture</legend>
      <p className="mb-2 text-xs text-ink-soft">Laissez les deux heures vides pour un jour de fermeture.</p>
      <div className="divide-y divide-line rounded-sm border border-line bg-surface">
        {JOURS.map((j) => (
          <div key={j.cle} className="flex items-center gap-2 px-3 py-2">
            <span className="w-24 shrink-0 text-sm">{j.nom}</span>
            <input type="time" name={`h_${j.cle}_o`} defaultValue={valeur?.[j.cle]?.o ?? ""} aria-label={`${j.nom} : ouverture`} className="min-w-0 flex-1 rounded-sm border border-line-strong px-2 py-1.5 text-sm" />
            <span aria-hidden className="text-ink-soft">–</span>
            <input type="time" name={`h_${j.cle}_f`} defaultValue={valeur?.[j.cle]?.f ?? ""} aria-label={`${j.nom} : fermeture`} className="min-w-0 flex-1 rounded-sm border border-line-strong px-2 py-1.5 text-sm" />
          </div>
        ))}
      </div>
    </fieldset>
  );
}
