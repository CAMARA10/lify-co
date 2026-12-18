import { redirect } from "next/navigation";
import { connexionAdmin } from "@/app/actions/admin";
import FormulaireSimple from "@/components/FormulaireSimple";
import { lireSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  if ((await lireSession("admin"))?.r === "admin") redirect("/admin");
  return (
    <main className="flex-1 mx-auto w-full max-w-md px-6 py-14">
      <h1 className="text-2xl font-semibold tracking-tight">Back office</h1>
      <div className="tag-card mt-6">
        <FormulaireSimple action={connexionAdmin} nom="mot_de_passe" label="Mot de passe" type="password" bouton="Entrer" />
      </div>
    </main>
  );
}
