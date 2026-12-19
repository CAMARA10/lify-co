import Link from "next/link";
import { getRepo } from "@/lib/db";
import CouturierCard from "@/components/CouturierCard";
import StoreLocator from "@/components/StoreLocator";

// Toujours à jour : les fiches changent via le back office.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const repo = getRepo();
  const [villes, tous] = await Promise.all([
    repo.getVilles(),
    repo.listCouturiers({ publishedOnly: true }),
  ]);
  const couturiers = tous
    .filter((c) => c.niveau_recommandation === "coup de cœur")
    .concat(tous.filter((c) => c.niveau_recommandation !== "coup de cœur"))
    .slice(0, 3);
  const nombreParVille = (id: string) => tous.filter((c) => c.ville_id === id).length;
  // Des couturiers sans aucune ville : lecture dégradée (la base n'a pas répondu à la requête des villes).
  // On l'affiche franchement plutôt que « Aucune ville disponible », et on évite les liens sans adresse de ville.
  const lectureDegradee = villes.length === 0 && tous.length > 0;

  return (
    <main className="flex-1">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line bg-canvas text-ink">
        <div aria-hidden className="pointer-events-none absolute -bottom-40 -right-24 h-[28rem] w-[28rem] rounded-full bg-coral opacity-40 blur-3xl" />
        <svg
          aria-hidden
          className="absolute inset-0 h-full w-full text-white opacity-[0.07]"
          viewBox="0 0 200 200"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <pattern id="motif" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M10 0 L20 10 L10 20 L0 10 Z" fill="currentColor" />
            </pattern>
          </defs>
          <rect width="200" height="200" fill="url(#motif)" />
        </svg>
        <div className="relative mx-auto max-w-5xl px-6 py-20 sm:py-28">
          <p className="wordmark text-2xl text-ink/70">Lify&amp;Co</p>
          <h1 className="mt-4 max-w-2xl text-4xl sm:text-5xl font-bold tracking-tight">
            Le guide des couturiers africains de confiance
          </h1>
          <p className="mt-4 max-w-xl text-ink/75">
            Une sélection de couturiers vérifiés, pour confier vos tissus précieux
            sans mauvaise surprise.
          </p>
          {villes.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-3">
              {villes.map((v) => (
                <Link key={v.id} href={`/${v.slug}`} className="btn">
                  Trouver à {v.nom}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {lectureDegradee && (
        <section className="mx-auto max-w-5xl px-6 pt-14" role="alert">
          <div className="tag-card">
            <p className="font-semibold">Données momentanément indisponibles</p>
            <p className="mt-1 text-sm text-ink-soft">
              Les villes n&apos;ont pas pu être chargées. Rechargez la page dans un instant.
            </p>
            <Link href="/" className="btn btn--ghost mt-4 inline-block">Recharger</Link>
          </div>
        </section>
      )}

      {/* Carte : recherche directe depuis l'accueil */}
      {tous.length > 0 && !lectureDegradee && (
        <section className="mx-auto max-w-5xl px-6 pt-14" aria-labelledby="carte-accueil">
          <h2 id="carte-accueil" className="eyebrow text-ink-soft">Trouver un couturier près de vous</h2>
          <p className="mt-2 mb-5 text-sm text-ink-soft">
            Touchez un repère sur la carte ou choisissez une ville pour découvrir les couturiers sélectionnés.
          </p>
          <StoreLocator couturiers={tous} villes={villes} />
        </section>
      )}

      {/* Villes disponibles */}
      <section className="mx-auto max-w-5xl px-6 py-14">
        <h2 className="eyebrow text-ink-soft">Villes disponibles</h2>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {villes.length === 0 && !lectureDegradee && (
            <p className="text-sm text-ink-soft">
              Aucune ville disponible pour le moment.
            </p>
          )}
          {villes.map((ville) => (
            <Link key={ville.id} href={`/${ville.slug}`} className="tag-card block hover:border-accent transition-colors">
              <span className="text-lg font-semibold">{ville.nom}</span>
              <span className="block mt-1 text-sm text-ink-soft">
                {nombreParVille(ville.id)} couturier{nombreParVille(ville.id) > 1 ? "s" : ""} · Voir la carte →
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Couturiers mis en avant */}
      {couturiers.length > 0 && !lectureDegradee && (
        <section className="mx-auto max-w-5xl px-6 pb-20">
          <h2 className="eyebrow text-ink-soft">Sélection Lify&amp;Co</h2>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {couturiers.map((c) => {
              const ville = villes.find((v) => v.id === c.ville_id);
              return (
                <CouturierCard key={c.id} couturier={c} villeSlug={ville?.slug ?? ""} />
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}
