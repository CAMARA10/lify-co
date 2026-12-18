import { notFound } from "next/navigation";
import Link from "next/link";
import { getRepo } from "@/lib/db";
import StoreLocator from "@/components/StoreLocator";

export const dynamic = "force-dynamic";

export default async function VillePage({
  params,
}: {
  params: Promise<{ ville: string }>;
}) {
  const { ville: villeSlug } = await params;
  const repo = getRepo();
  const ville = await repo.getVilleBySlug(villeSlug);
  if (!ville) notFound();

  const couturiers = await repo.listCouturiers({ villeId: ville.id, publishedOnly: true });

  return (
    <main className="flex-1 mx-auto max-w-5xl w-full px-6 py-10">
      <Link href="/" className="text-sm text-ink-soft hover:text-accent">← Toutes les villes</Link>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">Couturiers africains à {ville.nom}</h1>
      <p className="mt-2 text-ink-soft">
        {couturiers.length} couturier{couturiers.length > 1 ? "s" : ""} sélectionné{couturiers.length > 1 ? "s" : ""}
      </p>
      {couturiers.length === 0 ? (
        <div className="tag-card mt-8 max-w-md">
          <p className="text-ink-soft">Aucun couturier publié pour {ville.nom} pour le moment. Revenez bientôt.</p>
        </div>
      ) : (
        <div className="mt-6">
          <StoreLocator couturiers={couturiers} villeSlug={ville.slug} />
        </div>
      )}
    </main>
  );
}
