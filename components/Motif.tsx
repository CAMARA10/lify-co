/** Motif géométrique original (SVG), déterministe selon l'identifiant : remplace une photo absente. */
export default function Motif({ seed, className = "" }: { seed: string; className?: string }) {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const forme = h % 3;
  const taille = 18 + (h % 3) * 4;
  const id = `m-${h}`;
  return (
    <svg aria-hidden className={`bg-surface text-coral ${className}`} viewBox="0 0 120 120" preserveAspectRatio="xMidYMid slice">
      <defs>
        <pattern id={id} width={taille} height={taille} patternUnits="userSpaceOnUse">
          {forme === 0 && <path d={`M${taille / 2} 0 L${taille} ${taille / 2} L${taille / 2} ${taille} L0 ${taille / 2} Z`} fill="currentColor" opacity="0.35" />}
          {forme === 1 && <circle cx={taille / 2} cy={taille / 2} r={taille / 4} fill="currentColor" opacity="0.4" />}
          {forme === 2 && <path d={`M0 ${taille} L${taille} 0`} stroke="currentColor" strokeWidth="2" opacity="0.4" />}
        </pattern>
      </defs>
      <rect width="120" height="120" fill={`url(#${id})`} />
    </svg>
  );
}
