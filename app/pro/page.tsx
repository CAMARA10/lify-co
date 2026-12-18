import ChampsHoraires from "@/components/ChampsHoraires";
import { normaliserHoraires } from "@/lib/horaires";
import Link from "next/link";
import { deconnexionPro, enregistrerFichePro } from "@/app/actions/pro";
import FormulaireAction from "@/components/FormulaireAction";
import { Etiquette, champ } from "@/components/Champs";
import { getRepo } from "@/lib/db";
import { exigerPro } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function ProPage() {
  const id = await exigerPro();
  const repo = getRepo();
  const c = await repo.getCouturierById(id);
  if (!c) return <main className="p-10">Fiche introuvable.</main>;
  const villes = await repo.getVilles();
  const ville = villes.find((v) => v.id === c.ville_id);

  return (
    <main className="flex-1 mx-auto w-full max-w-2xl px-6 py-10">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow">Espace couturier</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">{c.nom}</h1>
          {(c.prenom || c.nom_famille) && <p className="mt-0.5 text-sm text-ink-soft">{[c.prenom, c.nom_famille].filter(Boolean).join(" ")}</p>}
          {c.statut !== "publié" && <p className="mt-1 text-sm text-thread">Fiche en brouillon : non visible du public.</p>}
        </div>
        <form action={deconnexionPro}><button className="text-sm text-ink-soft underline">Déconnexion</button></form>
      </div>

      {ville && c.statut === "publié" && (
        <Link href={`/${ville.slug}/${c.slug}`} className="mt-3 inline-block text-sm text-accent underline">Voir ma fiche publique →</Link>
      )}

      <div className="tag-card mt-6">
        <FormulaireAction action={enregistrerFichePro} libelle="Enregistrer">
          <div className="grid grid-cols-2 gap-3">
            <Etiquette label="Prénom">
              <input name="prenom" defaultValue={c.prenom ?? ""} required minLength={2} maxLength={60} autoComplete="given-name" className={champ} />
            </Etiquette>
            <Etiquette label="Nom">
              <input name="nom_famille" defaultValue={c.nom_famille ?? ""} required minLength={2} maxLength={60} autoComplete="family-name" className={champ} />
            </Etiquette>
          </div>
          <Etiquette label="Téléphone / WhatsApp">
            <input name="contact" defaultValue={c.contact ?? ""} maxLength={40} className={champ} />
          </Etiquette>
          <div className="grid grid-cols-2 gap-3">
            <Etiquette label="Ville">
              <select name="ville_id" required defaultValue={c.ville_id} className={champ}>
                {villes.map((v) => <option key={v.id} value={v.id}>{v.nom}</option>)}
              </select>
            </Etiquette>
            <Etiquette label="Quartier">
              <input name="quartier" defaultValue={c.quartier ?? ""} maxLength={80} className={champ} />
            </Etiquette>
          </div>
          <Etiquette label="Adresse affichée sur votre fiche (facultatif — active le bouton Itinéraire)">
            <input name="adresse" defaultValue={c.adresse ?? ""} maxLength={160} autoComplete="street-address" placeholder="12 rue Exemple, 75018 Paris" className={champ} />
          </Etiquette>
          <ChampsHoraires valeur={normaliserHoraires(c.horaires)} />
          <Etiquette label="Spécialités (séparées par des virgules)">
            <input name="tags" defaultValue={c.tags.join(", ")} required className={champ} />
          </Etiquette>

          <Etiquette label="Vidéo de présentation (lien YouTube ou Vimeo, facultatif)">
            <input name="video_url" type="url" defaultValue={c.video_url ?? ""} placeholder="https://www.youtube.com/watch?v=…" className={champ} />
          </Etiquette>

          <fieldset>
            <legend className="mb-2 text-sm text-ink-soft">Photos ({c.photos.length}/6){c.photos.length > 2 ? " — faites défiler →" : ""}</legend>
            {c.photos.length > 0 && (
              <div className="carrousel-piste -mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-2">
                {c.photos.map((p) => (
                  <label key={p} className="block w-[46%] min-w-0 shrink-0 snap-start text-xs sm:w-[30%]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p} alt="" className="aspect-[4/5] w-full rounded-sm border border-line object-cover" />
                    <span className="mt-1 flex items-center gap-1"><input type="checkbox" name="retirer" value={p} /> Retirer</span>
                  </label>
                ))}
              </div>
            )}
            {repo.mode === "supabase" ? (
              <input type="file" name="photo" accept="image/jpeg,image/png,image/webp" className="mt-3 block w-full max-w-full text-sm" />
            ) : (
              <p className="mt-2 text-xs text-ink-soft">Le téléversement de photos est actif une fois Supabase connecté.</p>
            )}
            <p className="mt-1 text-xs text-ink-soft">JPEG, PNG ou WebP, 3 Mo maximum.</p>
          </fieldset>
        </FormulaireAction>
      </div>
      <p className="mt-4 text-xs text-ink-soft">
        La description de votre fiche est rédigée par l’équipe Lify&amp;Co. Pour la modifier, contactez-nous.
      </p>
    </main>
  );
}
