import Link from "next/link";
import AdminNav from "@/components/AdminNav";
import { getRepo } from "@/lib/db";
import { exigerAdmin } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ enregistre?: string }> }) {
  await exigerAdmin();
  const { enregistre } = await searchParams;
  const repo = getRepo();
  const [couturiers, villes] = await Promise.all([repo.listCouturiers(), repo.getVilles()]);
  const nomVille = (id: string) => villes.find((v) => v.id === id)?.nom ?? "—";

  return (
    <main className="flex-1 mx-auto w-full max-w-5xl px-6 py-8">
      <AdminNav actif="couturiers" />
      <div className="mt-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Couturiers ({couturiers.length})</h1>
        <Link href="/admin/nouveau/edit" className="btn">+ Ajouter</Link>
      </div>
      {enregistre && <p role="status" className="mt-3 text-sm text-green-800">Fiche enregistrée.</p>}
      <div className="mt-4 overflow-x-auto rounded-sm border border-line bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="bg-accent-soft/50 text-xs uppercase tracking-wide text-ink-soft">
            <tr><th className="p-3">Nom</th><th className="p-3">Ville</th><th className="p-3">Niveau</th><th className="p-3">Statut</th><th className="p-3" /></tr>
          </thead>
          <tbody>
            {couturiers.map((c) => (
              <tr key={c.id} className="border-t border-line">
                <td className="p-3 font-medium">{c.nom}{c.demo && <span className="ml-2 text-xs text-ink-soft">(exemple)</span>}</td>
                <td className="p-3">{nomVille(c.ville_id)}</td>
                <td className="p-3">{c.niveau_recommandation}</td>
                <td className="p-3">{c.statut === "publié" ? "Publié" : "Brouillon"}</td>
                <td className="p-3 text-right"><Link href={`/admin/${c.id}/edit`} className="text-accent underline">Modifier</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
