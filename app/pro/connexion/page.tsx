import { redirect } from "next/navigation";
import { connexionPro } from "@/app/actions/pro";
import FormulaireSimple from "@/components/FormulaireSimple";
import { CLE_DEMO } from "@/lib/db/memory";
import { getRepo } from "@/lib/db";
import { lireSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function ConnexionProPage() {
  if ((await lireSession("pro"))?.r === "pro") redirect("/pro");
  const demo = getRepo().mode === "demo";
  return (
    <main className="flex-1 mx-auto w-full max-w-md px-6 py-14">
      <h1 className="text-2xl font-semibold tracking-tight">Espace couturier</h1>
      <p className="mt-2 text-sm text-ink-soft">
        Accès réservé aux couturiers abonnés. Saisissez la clé de souscription remise par Lify&amp;Co.
      </p>
      <div className="tag-card mt-6">
        <FormulaireSimple action={connexionPro} nom="cle" label="Clé de souscription" bouton="Se connecter" placeholder="LIFY-XXXX-XXXX-XXXX-XXXX" />
      </div>
      {demo && (
        <p className="mt-4 text-xs text-ink-soft">
          Démo : utilisez la clé <code className="rounded bg-accent-soft px-1">{CLE_DEMO}</code>
        </p>
      )}
    </main>
  );
}
