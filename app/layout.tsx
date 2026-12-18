import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { getRepo } from "@/lib/db";

export const metadata: Metadata = {
  title: "Lify&Co — Le guide des couturiers africains",
  description: "Trouvez un couturier africain de confiance près de chez vous.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const demo = getRepo().mode === "demo";
  return (
    <html lang="fr" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">
        {demo && (
          <p className="bg-thread/15 px-4 py-1.5 text-center text-xs text-ink">
            Mode démonstration — données d’exemple, non persistantes.
          </p>
        )}
        <header className="border-b border-line bg-surface">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
            <Link href="/" className="wordmark text-3xl" aria-label="Lify&Co, accueil">
              Lify&amp;Co
            </Link>
            <nav className="flex items-center gap-5 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">
              <Link href="/" className="hover:text-ink">Villes</Link>
              <Link href="/pro" className="border border-ink px-3 py-2 text-ink transition-colors hover:bg-ink hover:text-canvas">
                Espace couturier
              </Link>
            </nav>
          </div>
        </header>
        {children}
        <footer className="border-t border-line py-6 text-center text-[11px] uppercase tracking-[0.14em] text-ink-soft">
          Lify&amp;Co — version bêta · réalisé par Belofis
        </footer>
      </body>
    </html>
  );
}
