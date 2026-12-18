import ChampsHoraires from "@/components/ChampsHoraires";
import { normaliserHoraires } from "@/lib/horaires";
import { notFound } from "next/navigation";
import Link from "next/link";
import { enregistrerCouturier } from "@/app/actions/admin";
import AdminNav from "@/components/AdminNav";
import { Etiquette, champ } from "@/components/Champs";
import FormulaireAction from "@/components/FormulaireAction";
import { getRepo } from "@/lib/db";
import { exigerAdmin } from "@/lib/session";
import { NIVEAUX } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  await exigerAdmin();
  const { id } = await params;
  const repo = getRepo();
  const villes = await repo.getVilles();
  const c = id === "nouveau" ? null : await repo.getCouturierById(id);
  if (id !== "nouveau" && !c) notFound();

  return (
    <main className="flex-1 mx-auto w-full max-w-2xl px-6 py-8">
      <AdminNav actif="couturiers" />
      <Link href="/admin" className="mt-4 inline-block text-sm text-ink-soft hover:text-accent">← Retour à la liste</Link>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">{c ? c.nom : "Nouveau couturier"}</h1>
      <div className="tag-card mt-6">
        <FormulaireAction action={enregistrerCouturier} libelle="Enregistrer">
          {c && <input type="hidden" name="id" value={c.id} />}
          <Etiquette label="Nom de la fiche (atelier ou nom affiché)"><input name="nom" required defaultValue={c?.nom} className={champ} /></Etiquette>
          <div className="grid grid-cols-2 gap-3">
            <Etiquette label="Prénom du couturier"><input name="prenom" maxLength={60} defaultValue={c?.prenom ?? ""} className={champ} /></Etiquette>
            <Etiquette label="Nom du couturier"><input name="nom_famille" maxLength={60} defaultValue={c?.nom_famille ?? ""} className={champ} /></Etiquette>
          </div>
          <Etiquette label="Ville">
            <select name="ville_id" required defaultValue={c?.ville_id ?? ""} className={champ}>
              <option value="" disabled>Choisir…</option>
              {villes.map((v) => <option key={v.id} value={v.id}>{v.nom}</option>)}
            </select>
          </Etiquette>
          <Etiquette label="Quartier"><input name="quartier" defaultValue={c?.quartier ?? ""} className={champ} /></Etiquette>
          <Etiquette label="Adresse (affichée publiquement, facultative : active le bouton Itinéraire)"><input name="adresse" maxLength={160} defaultValue={c?.adresse ?? ""} placeholder="12 rue Exemple, 75018 Paris" className={champ} /></Etiquette>
          <ChampsHoraires valeur={normaliserHoraires(c?.horaires)} />
          <div className="grid grid-cols-2 gap-3">
            <Etiquette label="Latitude"><input name="lat" required inputMode="decimal" defaultValue={c?.lat} placeholder="48.8566" className={champ} /></Etiquette>
            <Etiquette label="Longitude"><input name="lng" required inputMode="decimal" defaultValue={c?.lng} placeholder="2.3522" className={champ} /></Etiquette>
          </div>
          <Etiquette label="Spécialités (séparées par des virgules)"><input name="tags" defaultValue={c?.tags.join(", ")} placeholder="wax, bazin, tenue de mariage" className={champ} /></Etiquette>
          <Etiquette label="Description éditoriale (rédigée par Lify&Co)"><textarea name="description" rows={4} maxLength={1500} defaultValue={c?.description ?? ""} className={champ} /></Etiquette>
          <Etiquette label="Contact (téléphone / WhatsApp)"><input name="contact" defaultValue={c?.contact ?? ""} className={champ} /></Etiquette>
          <Etiquette label="Vidéo de présentation (lien YouTube ou Vimeo)"><input name="video_url" type="url" defaultValue={c?.video_url ?? ""} placeholder="https://www.youtube.com/watch?v=…" className={champ} /></Etiquette>
          <div className="grid grid-cols-2 gap-3">
            <Etiquette label="Niveau de recommandation">
              <select name="niveau_recommandation" defaultValue={c?.niveau_recommandation ?? "sélection"} className={champ}>
                {NIVEAUX.map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </Etiquette>
            <Etiquette label="Statut">
              <select name="statut" defaultValue={c?.statut ?? "brouillon"} className={champ}>
                <option value="brouillon">Brouillon</option>
                <option value="publié">Publié</option>
              </select>
            </Etiquette>
          </div>
        </FormulaireAction>
      </div>
    </main>
  );
}
