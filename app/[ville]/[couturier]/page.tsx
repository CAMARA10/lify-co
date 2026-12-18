import { notFound } from "next/navigation";
import Link from "next/link";
import { getRepo } from "@/lib/db";
import { lireVisiteurId } from "@/lib/visiteur";
import Motif from "@/components/Motif";
import LikeButton from "@/components/LikeButton";
import ShareButtons from "@/components/ShareButtons";
import CommentForm from "@/components/CommentForm";
import { analyserVideo } from "@/lib/video";

export const dynamic = "force-dynamic";

export default async function FichePage({
  params,
}: {
  params: Promise<{ ville: string; couturier: string }>;
}) {
  const { ville: villeSlug, couturier: slug } = await params;
  const repo = getRepo();
  const ville = await repo.getVilleBySlug(villeSlug);
  if (!ville) notFound();
  const c = await repo.getCouturierBySlug(ville.id, slug);
  if (!c || c.statut !== "publié") notFound();

  const vid = await lireVisiteurId();
  const [temoignages, commentaires, like] = await Promise.all([
    repo.getTemoignages(c.id),
    repo.listCommentairesPublies(c.id),
    repo.likeInfo(c.id, vid),
  ]);
  const video = analyserVideo(c.video_url);
  const personne = [c.prenom, c.nom_famille].filter(Boolean).join(" ");
  const wa = c.contact ? c.contact.replace(/[^\d]/g, "") : "";

  return (
    <main className="flex-1 mx-auto max-w-3xl w-full px-6 py-10">
      <Link href={`/${ville.slug}`} className="text-sm text-ink-soft hover:text-accent">← Couturiers à {ville.nom}</Link>

      {c.demo && (
        <p className="mt-4 rounded-sm border border-thread/40 bg-thread/10 px-3 py-2 text-xs">
          Fiche d’exemple : données fictives, présentées pour la démonstration.
        </p>
      )}

      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        {(c.photos.length > 0 ? c.photos : [null, null, null]).slice(0, 6).map((p, i) => (
          <div key={p ?? i} className={`h-40 overflow-hidden rounded-sm ${i === 0 && c.photos.length > 0 ? "sm:col-span-2 sm:row-span-1" : ""}`}>
            {p ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p} alt={`${c.nom} — photo ${i + 1}`} className="h-full w-full object-cover" />
            ) : (
              <Motif seed={`${c.id}-${i}`} className="h-full w-full" />
            )}
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">{c.nom}</h1>
          {personne && <p className="mt-1 text-ink">{personne}</p>}
          <p className="mt-1 text-ink-soft">{c.quartier?.includes(ville.nom) ? c.quartier : [c.quartier, ville.nom].filter(Boolean).join(" · ")}</p>
        </div>
        <span className="rounded-sm border border-thread/40 px-2 py-1 text-xs uppercase tracking-wide text-thread">
          {c.niveau_recommandation}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {c.tags.map((t) => (
          <span key={t} className="rounded-full border border-line px-2.5 py-0.5 text-sm text-ink-soft">{t}</span>
        ))}
      </div>

      {c.description && <p className="mt-6 leading-relaxed">{c.description}</p>}

      {video && (
        <section className="mt-8" aria-label="Vidéo de présentation">
          <h2 className="eyebrow">Présentation en vidéo</h2>
          <div className="mt-3 aspect-video overflow-hidden rounded-sm border border-line bg-ink">
            <iframe
              src={video.embed}
              title={`Présentation de ${c.nom}`}
              loading="lazy"
              allow="accelerometer; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              className="h-full w-full"
            />
          </div>
        </section>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <LikeButton couturierId={c.id} initial={like} />
        {c.contact && (
          <a
            href={wa ? `https://wa.me/${wa}` : `tel:${c.contact}`}
            className="btn"
          >
            Contacter · {c.contact}
          </a>
        )}
      </div>

      <section className="mt-8">
        <h2 className="eyebrow">Partager</h2>
        <div className="mt-2"><ShareButtons titre={c.nom} /></div>
      </section>

      {temoignages.length > 0 && (
        <section className="mt-10">
          <h2 className="eyebrow">Témoignages</h2>
          <div className="mt-3 space-y-3">
            {temoignages.map((t) => (
              <blockquote key={t.id} className="tag-card">
                <p>« {t.texte} »</p>
                {t.auteur && <footer className="mt-2 text-sm text-ink-soft">— {t.auteur}</footer>}
              </blockquote>
            ))}
          </div>
        </section>
      )}

      <section className="mt-10">
        <h2 className="eyebrow">Commentaires ({commentaires.length})</h2>
        <div className="mt-3 space-y-3">
          {commentaires.length === 0 && <p className="text-sm text-ink-soft">Pas encore de commentaire. Soyez le premier à partager votre expérience.</p>}
          {commentaires.map((m) => (
            <div key={m.id} className="rounded-sm border border-line bg-surface p-3">
              <p className="text-sm">{m.texte}</p>
              <p className="mt-1 text-xs text-ink-soft">{m.auteur} · {new Date(m.created_at).toLocaleDateString("fr-FR", { timeZone: "Europe/Paris" })}</p>
            </div>
          ))}
        </div>
        <div className="mt-6">
          <h3 className="mb-2 text-sm font-medium">Laisser un commentaire</h3>
          <CommentForm couturierId={c.id} />
        </div>
      </section>
    </main>
  );
}
