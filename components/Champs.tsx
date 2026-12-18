export const champ =
  "w-full rounded-sm border border-line-strong bg-surface px-3 py-2 text-sm focus:border-accent focus:outline-none";
export const bouton =
  "btn";

export function Etiquette({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-ink-soft">{label}</span>
      {children}
    </label>
  );
}

export function Message({ etat }: { etat: { ok: boolean; message: string } | null }) {
  if (!etat) return null;
  return (
    <p role="status" className={`text-sm ${etat.ok ? "text-green-800" : "text-red-700"}`}>
      {etat.message}
    </p>
  );
}
