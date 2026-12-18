const seaux = new Map<string, number[]>();

/**
 * Limiteur simple en mémoire (par instance serveur) : suffisant pour freiner
 * les abus occasionnels sur la démo. Retourne true si l'action est autorisée.
 */
export function autoriser(cle: string, max: number, fenetreMs: number): boolean {
  const now = Date.now();
  const recents = (seaux.get(cle) ?? []).filter((t) => now - t < fenetreMs);
  if (recents.length >= max) {
    seaux.set(cle, recents);
    return false;
  }
  recents.push(now);
  seaux.set(cle, recents);
  return true;
}
