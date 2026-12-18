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
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4">
            <Link href="/" className="wordmark shrink-0 text-[1.65rem] sm:text-3xl" aria-label="Lify&Co, accueil">
              Lify&amp;Co
            </Link>
            <nav className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-soft sm:gap-5 sm:text-[11px] sm:tracking-[0.14em]">
              <Link href="/" className="hover:text-ink max-[359px]:hidden">Villes</Link>
              <Link href="/pro" className="whitespace-nowrap border border-ink px-2.5 py-2 text-ink sm:px-3 transition-colors hover:bg-ink hover:text-canvas">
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
