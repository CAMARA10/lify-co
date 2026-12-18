/** Horaires d'ouverture et itinéraire : structure, validation, lecture, statut « ouvert maintenant » (heure de Paris). */

export const JOURS = [
  { cle: "lun", nom: "Lundi" },
  { cle: "mar", nom: "Mardi" },
  { cle: "mer", nom: "Mercredi" },
  { cle: "jeu", nom: "Jeudi" },
  { cle: "ven", nom: "Vendredi" },
  { cle: "sam", nom: "Samedi" },
  { cle: "dim", nom: "Dimanche" },
] as const;

export type JourCle = (typeof JOURS)[number]["cle"];
/** Un jour absent = fermé. o = ouverture, f = fermeture, au format HH:MM. */
export type Horaires = Partial<Record<JourCle, { o: string; f: string }>>;

const HEURE = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Lit les champs h_{jour}_o / h_{jour}_f d'un formulaire. */
export function lireHoraires(fd: FormData): { horaires: Horaires | null } | { erreur: string } {
  const h: Horaires = {};
  for (const j of JOURS) {
    const o = String(fd.get(`h_${j.cle}_o`) ?? "").trim();
    const f = String(fd.get(`h_${j.cle}_f`) ?? "").trim();
    if (!o && !f) continue;
    if (!HEURE.test(o) || !HEURE.test(f)) return { erreur: `${j.nom} : renseignez l'heure d'ouverture et de fermeture, ou laissez les deux vides (fermé).` };
    if (o >= f) return { erreur: `${j.nom} : la fermeture doit être après l'ouverture.` };
    h[j.cle] = { o, f };
  }
  return { horaires: Object.keys(h).length ? h : null };
}

/** Lecture défensive de la valeur stockée (jsonb). */
export function normaliserHoraires(v: unknown): Horaires | null {
  if (!v || typeof v !== "object") return null;
  const h: Horaires = {};
  for (const j of JOURS) {
    const e = (v as Record<string, unknown>)[j.cle];
    if (e && typeof e === "object") {
      const { o, f } = e as { o?: unknown; f?: unknown };
      if (typeof o === "string" && typeof f === "string" && HEURE.test(o) && HEURE.test(f) && o < f) h[j.cle] = { o, f };
    }
  }
  return Object.keys(h).length ? h : null;
}

const JOUR_INDEX: Record<string, number> = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };

/** Jour (0 = lundi) et heure HH:MM à Paris. */
export function maintenantParis(d = new Date()): { jour: number; hhmm: string } {
  const p = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d);
  const get = (t: string) => p.find((x) => x.type === t)?.value ?? "";
  return { jour: JOUR_INDEX[get("weekday")] ?? 0, hhmm: `${get("hour")}:${get("minute")}` };
}

export const formaterHeure = (hhmm: string) => hhmm.replace(/^0/, "").replace(":00", "h").replace(":", "h");

/** « Ouvert · jusqu'à 18h » / « Fermé · ouvre demain à 9h ». */
export function statutOuverture(h: Horaires, d = new Date()): { ouvert: boolean; texte: string } {
  const { jour, hhmm } = maintenantParis(d);
  const auj = h[JOURS[jour].cle];
  if (auj && hhmm >= auj.o && hhmm < auj.f) return { ouvert: true, texte: `Ouvert · jusqu'à ${formaterHeure(auj.f)}` };
  if (auj && hhmm < auj.o) return { ouvert: false, texte: `Fermé · ouvre à ${formaterHeure(auj.o)}` };
  for (let n = 1; n <= 7; n++) {
    const j = (jour + n) % 7;
    const e = h[JOURS[j].cle];
    if (e) return { ouvert: false, texte: `Fermé · ouvre ${n === 1 ? "demain" : JOURS[j].nom.toLowerCase()} à ${formaterHeure(e.o)}` };
  }
  return { ouvert: false, texte: "Fermé" };
}

/** Lien d'itinéraire Google Maps (sans clé). Uniquement si une adresse précise est renseignée. */
export function lienItineraire(adresse: string | null, villeNom: string): string | null {
  if (!adresse) return null;
  const dest = /\d{5}/.test(adresse) || adresse.toLowerCase().includes(villeNom.toLowerCase()) ? adresse : `${adresse}, ${villeNom}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest)}`;
}
