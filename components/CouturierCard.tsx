import Link from "next/link";
import type { Couturier } from "@/lib/types";
import Motif from "./Motif";

export default function CouturierCard({
  couturier,
  villeSlug,
}: {
  couturier: Couturier;
  villeSlug: string;
}) {
  return (
    <Link href={`/${villeSlug}/${couturier.slug}`} className="tag-card block hover:border-accent transition-colors">
      <div className="mb-3 h-20 overflow-hidden rounded-sm">
        {couturier.photos[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={couturier.photos[0]} alt="" className="h-full w-full object-cover" />
        ) : (
          <Motif seed={couturier.id} className="h-full w-full" />
        )}
      </div>
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-semibold text-ink">{couturier.nom}</h3>
        <span className="shrink-0 text-[11px] uppercase tracking-wide text-thread border border-thread/40 rounded-sm px-1.5 py-0.5">
          {couturier.niveau_recommandation}
        </span>
      </div>
      {couturier.quartier && <p className="mt-1 text-xs text-ink-soft">{couturier.quartier}</p>}
      <div className="mt-2 flex flex-wrap gap-1.5">
        {couturier.tags.map((tag) => (
          <span key={tag} className="text-xs text-ink-soft border border-line rounded-full px-2 py-0.5">{tag}</span>
        ))}
      </div>
    </Link>
  );
}
