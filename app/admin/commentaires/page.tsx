import { modererCommentaire } from "@/app/actions/admin";
import AdminNav from "@/components/AdminNav";
import { getRepo } from "@/lib/db";
import { exigerAdmin } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function CommentairesPage() {
  await exigerAdmin();
  const attente = await getRepo().listCommentairesParStatut("en_attente");
  return (
    <main className="flex-1 mx-auto w-full max-w-3xl px-6 py-8">
      <AdminNav actif="commentaires" />
      <h1 className="mt-6 text-2xl font-semibold tracking-tight">Commentaires à modérer ({attente.length})</h1>
      {attente.length === 0 && <p className="mt-4 text-sm text-ink-soft">Rien en attente.</p>}
      <div className="mt-4 space-y-3">
        {attente.map((m) => (
          <div key={m.id} className="rounded-sm border border-line bg-surface p-4">
            <p className="text-xs text-ink-soft">Sur « {m.couturier_nom} » · {m.auteur} · {new Date(m.created_at).toLocaleString("fr-FR", { timeZone: "Europe/Paris" })} · <span title="Identifiant de traçage">{m.trace_id}</span></p>
            <p className="mt-2 text-sm whitespace-pre-wrap">{m.texte}</p>
            <form action={modererCommentaire} className="mt-3 flex gap-2">
              <input type="hidden" name="id" value={m.id} />
              <button name="statut" value="publié" className="btn !px-3 !py-1.5">Publier</button>
              <button name="statut" value="refusé" className="rounded-sm border border-line-strong px-3 py-1.5 text-sm">Refuser</button>
            </form>
          </div>
        ))}
      </div>
    </main>
  );
}
