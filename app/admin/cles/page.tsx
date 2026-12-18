import { revoquerCle } from "@/app/actions/admin";
import AdminNav from "@/components/AdminNav";
import GenererCle from "@/components/GenererCle";
import { getRepo } from "@/lib/db";
import { exigerAdmin } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function ClesPage() {
  await exigerAdmin();
  const repo = getRepo();
  const [cles, couturiers] = await Promise.all([repo.listCles(), repo.listCouturiers()]);
  return (
    <main className="flex-1 mx-auto w-full max-w-3xl px-6 py-8">
      <AdminNav actif="cles" />
      <h1 className="mt-6 text-2xl font-semibold tracking-tight">Clés de souscription</h1>
      <div className="tag-card mt-4"><GenererCle couturiers={couturiers.map((c) => ({ id: c.id, nom: c.nom }))} /></div>
      <div className="mt-6 overflow-x-auto rounded-sm border border-line bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="bg-accent-soft/50 text-xs uppercase tracking-wide text-ink-soft"><tr><th className="p-3">Couturier</th><th className="p-3">Libellé</th><th className="p-3">Statut</th><th className="p-3" /></tr></thead>
          <tbody>
            {cles.length === 0 && <tr><td className="p-3 text-ink-soft" colSpan={4}>Aucune clé.</td></tr>}
            {cles.map((k) => (
              <tr key={k.id} className="border-t border-line">
                <td className="p-3">{k.couturier_nom}</td><td className="p-3">{k.libelle}</td>
                <td className="p-3">{k.actif ? "Active" : "Révoquée"}</td>
                <td className="p-3 text-right">{k.actif && <form action={revoquerCle}><input type="hidden" name="id" value={k.id} /><button className="text-red-700 underline">Révoquer</button></form>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
