import Link from "next/link";
import { deconnexionAdmin } from "@/app/actions/admin";

export default function AdminNav({ actif }: { actif: "couturiers" | "commentaires" | "cles" }) {
  const lien = (href: string, label: string, id: string) => (
    <Link href={href} className={`border-b-2 pb-2 ${actif === id ? "border-accent text-ink" : "border-transparent text-ink-soft hover:text-accent"}`}>{label}</Link>
  );
  return (
    <nav className="flex items-center gap-6 border-b border-line text-sm">
      {lien("/admin", "Couturiers", "couturiers")}
      {lien("/admin/commentaires", "Commentaires", "commentaires")}
      {lien("/admin/cles", "Clés de souscription", "cles")}
      <form action={deconnexionAdmin} className="ml-auto pb-2"><button className="text-ink-soft underline">Déconnexion</button></form>
    </nav>
  );
}
