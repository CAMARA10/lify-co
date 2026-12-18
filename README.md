# Lify&Co — prototype V1

Annuaire de couturiers africains de confiance (Next.js + Supabase).

## Lancer en local (mode démo, sans base)
```bash
npm install
ADMIN_PASSWORD=choisis-une-phrase npm run dev
```
Sans variables Supabase, le site utilise des données d'exemple en mémoire.
Espace couturier (démo) : clé `LIFY-DEMO-0000-0000-0001`. Back office : `/admin`.

## Mise en ligne
1. Supabase > SQL Editor : exécuter `supabase/schema_corrige.sql` (si base vide), puis `mvp.sql`, puis `seed_demo.sql`.
2. Vercel > Environment Variables : voir `.env.local.example` (4 variables), puis redéployer.
3. Avant la mise en service réelle : `delete from couturiers where demo = true;`

## Contrôles
`npm run lint && npx tsc --noEmit && npm run build`, puis `tests/parcours_e2e.py`.
