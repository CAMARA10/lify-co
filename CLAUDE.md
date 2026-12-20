# Lify&Co — Contexte projet pour Claude Code

## Le projet

Lify&Co est un annuaire/store locator de couturiers africains fiables, pensé
pour résoudre un problème simple : il n'existe aujourd'hui aucune référence
fiable pour trouver un couturier de confiance à qui confier des tissus
précieux (wax, bazin...). Le produit centralise une sélection de couturiers
avec différents niveaux de recommandation.

## Périmètre V1 — MVP de démonstration client (hors SEO)

Valeur de ce lot V1 : **3 500 € HT** (valeur livrée, pas un calcul en jours/homme,
qui reste une donnée interne non communiquée).

**Inclus (livré dans le prototype) :**
- Home (carte de recherche, villes disponibles, sélection Lify&Co)
- Pages villes : store locator carte Leaflet + liste synchronisées, **barre de recherche par mot-clé** (nom, quartier, adresse, spécialités, description ; sans accents ni casse) et filtre par ville sur l'accueil
- Fiche couturier : visuels, tags, description éditoriale, contact, témoignages
- **Likes** et **partage externe** (WhatsApp, Facebook, copier le lien)
- **Commentaires visiteurs**, anonymes (prénom), **modérés avant publication**
- **Espace couturier `/pro`** : accès par **clé de souscription** (générée par l'admin,
  stockée hachée SHA-256) ; le couturier modifie contact, quartier, spécialités, photos
  (la description éditoriale reste à Lify&Co)
- **Back office `/admin`** (mot de passe) : CRUD couturiers, modération, clés (génération/révocation)
- Identifiant visiteur anonyme (UUID v4, cookie) et **trace id** `trace-{horodatage}-{uuid court}`
  sur chaque like/commentaire
- Villes de lancement : **Paris et Aubervilliers** (décision la plus récente ; remplace La Courneuve)
- Fiches d'exemple fictives (`demo = true`, bandeau visible) à remplacer par les 20 couturiers réels

**Explicitement HORS scope V1 :**
- SEO (guides, meta tags, sitemap, données structurées) — lot séparé
- Filtres avancés (prix, disponibilité…) ; la recherche par mot-clé simple est livrée (demande du 18/12/2026)
- Connexion Google/Meta pour les visiteurs, messagerie, comptes particuliers (vision V2 du catalogue de services)
- Paiement en ligne de l'abonnement (la clé est remise manuellement)
- Statistiques couturiers
- **Interactions sur les commentaires (retour test du 28/11/2026, repoussé en V2, à chiffrer à part)** : répondre à un commentaire (fil), liker un commentaire, vote « utile / pas utile » sur un commentaire

Ne pas ajouter d'autres fonctionnalités de soi-même : elles sont repoussées en V2.

## Architecture — décisions tranchées, ne pas rediscuter

| Sujet | Décision |
|---|---|
| Monolithique vs microservices | **Monolithique**. Un seul projet, un seul repo. |
| Backend séparé (Express/FastAPI...) | **Non**. Next.js gère front + API routes. |
| API à construire à la main | **Non**. Supabase expose déjà une API REST/GraphQL sur la base Postgres. |
| Base de données | **Postgres via Supabase** (relationnelle, pas de NoSQL). |
| Rendu des pages | Pages publiques rendues **à la demande** (données toujours à jour après édition au back office). **CSR** pour la carte Leaflet. Le SSG/ISR pour le SEO sera étudié avec le lot SEO (hors scope V1). |
| Authentification | Pas de comptes. Admin : mot de passe unique (`ADMIN_PASSWORD`). Couturiers : clé de souscription. Visiteurs : identifiant anonyme. Sessions = cookie HttpOnly signé HMAC. |
| Accès aux données | **Serveur uniquement** via `lib/db` (clé `service_role`, jamais exposée). Le navigateur n'appelle pas Supabase. RLS : la clé publique ne lit que le catalogue publié. |
| Mode démo | Sans variables Supabase, le site tourne sur des données d'exemple en mémoire (`lib/db/memory.ts`). |
| Hébergement | **Vercel** (app) + **Supabase** (données/storage), tout managé. |

Si une tâche semble nécessiter de sortir de ce cadre (nouveau service, nouvelle
base, nouvelle techno), s'arrêter et demander confirmation plutôt que de
décider seul.

## Stack technique

- **Framework** : Next.js (App Router)
- **Base de données** : Supabase (Postgres)
- **Stockage images** : Supabase Storage
- **Carte** : Leaflet + OpenStreetMap (par défaut) — Mapbox si rendu premium souhaité
- **Hébergement** : Vercel

## Schéma de base de données

- `villes` : id, nom, slug
- `couturiers` : id, slug (unique par ville), nom, ville_id, quartier, lat, lng, tags[], description
  (éditoriale, Lify&Co), photos[] (Supabase Storage, bucket `photos`), contact, niveau_recommandation
  (sélection / recommandé / coup de cœur, choix manuel), statut (brouillon / publié), demo
- `temoignages` : id, couturier_id, texte, auteur (saisis par l'admin)
- `commentaires` : couturier_id, auteur, texte, statut (en_attente / publié / refusé), visiteur_id, trace_id
- `likes` : (couturier_id, visiteur_id) unique, trace_id
- `cles_souscription` : couturier_id, libelle, cle_hash (SHA-256), actif
- RLS activée partout ; la clé publique ne lit que villes, couturiers publiés et leurs témoignages.

## Arborescence

```
app/
├── page.tsx · [ville]/page.tsx · [ville]/[couturier]/page.tsx   (public)
├── pro/ (connexion, fiche) · admin/ (login, liste, [id]/edit, commentaires, cles)
└── actions/ public.ts · pro.ts · admin.ts      (server actions, autorisation revérifiée dans chacune)
components/  StoreLocator, MapView (Leaflet, CSR), LikeButton, ShareButtons, CommentForm, Motif…
lib/         db/ (repo.ts contrat, supabase.ts, memory.ts), session.ts, visiteur.ts, cles.ts, seed.ts
supabase/    schema_corrige.sql → mvp.sql → seed_demo.sql
tests/       parcours_e2e.py (Playwright)
```

## Méthode de travail (à respecter à chaque session)

1. Une tâche = un prompt = une portée bornée. Ne jamais enchaîner plusieurs
   tâches non validées d'affilée.
2. Après chaque tâche : attendre que l'utilisateur teste en local
   (`npm run dev`) et valide avant de continuer.
3. Un commit git par tâche validée.
4. Ne jamais introduire une dépendance, un service externe ou une techno non
   listée ci-dessus sans le signaler explicitement d'abord.
5. Le back office reste volontairement simple (formulaire + upload basique) —
   ne pas sur-construire.

## État d'avancement

Version bêta (retour test du 28/11/2026) : codée et testée en local (build, lint, types, 43 contrôles de parcours).
Ajouts : prénom + nom du couturier (pas de raison sociale), ville modifiable par le couturier (slug et position
recalculés), vidéo de présentation par lien YouTube/Vimeo (intégration nocookie ; téléversement de fichier vidéo = V2),
sessions admin et couturier séparées, heures affichées en Europe/Paris, design noir et blanc éditorial aligné sur le deck Canva.
Avant mise en ligne : exécuter `supabase/beta.sql` puis `supabase/beta2.sql` (adresse, horaires), puis redéployer.
Le couturier pro peut désormais modifier : prénom, nom, téléphone, ville, quartier, spécialités, vidéo, photos.

## Système de design (charte bêta 4 : « crème éditorial », décision du 19/12/2026)

- Palette claire : fond crème `--canvas` #f6f1e7 (cartes `--surface` blanc), texte marine `--ink` #14213d, gris doux `--ink-soft` #4a5470,
  corail foncé `--coral`/`--accent` #c8372b pour liens, repères actifs et aplats, `--thread` #a82a1f = texte d'alerte.
  Un aplat corail porte du texte **blanc** (`--on-coral`, 5,2:1), jamais du marine. `--navy` et `--cream` restent fixes (carte, repères, flèches).
  Contrastes mesurés : marine/crème 14,2:1, gris/crème 6,7:1, corail/crème 4,6:1 (corail/blanc 5,2:1), alerte/crème 6,2:1.
  `html { color-scheme: light }`. (Remplace la charte bêta 3 marine/crème/corail, jugée trop sombre.)
- Carte Leaflet seule en clair, style proche de Google Maps (fond #f1efec, tuiles OSM adoucies : saturation 0,55) ; repères marine (`--navy`), repère actif corail, barre de recherche crème, zoom marine. Les tuiles CARTO publiques exigent désormais une clé API (testé le 19/12/2026) : un fond plus fidèle passerait par Mapbox/MapTiler (service à valider).
- Typo : **Fraunces** (variable, licence OFL, validée le 20/12/2026) pour les titres h1–h3 et la classe `.titre` ; Montserrat (variable) pour le texte et les surtitres ; Barlow Condensed gras pour le logotype. Dépendances : `@fontsource-variable/fraunces`, `@fontsource-variable/montserrat`, `@fontsource/barlow-condensed`. « Super Adorable » écartée (police cartoon, licence commerciale floue).
- Boutons `.btn` (corail, texte blanc ; survol marine) / `.btn--ghost` (CSS non layered : surcharge via modificateurs `!`).
- Fiche couturier : carrousel de photos dans un cadre unique, boutons Contacter / Itinéraire, bloc « Infos pratiques »
  (statut ouvert/fermé à l'heure de Paris, adresse, horaires du jour repérés), vidéo, partage, témoignages, commentaires.
- Composant signature : `.tag-card` (bordure pointillée + œillet).
- Pas de photos tierces : motifs géométriques en SVG tant qu'un couturier n'a pas téléversé les siennes.

## Adresse, horaires, itinéraire (retour du 18/12/2026, vidéos LocalRanker)

- Colonnes `couturiers.adresse` (texte) et `couturiers.horaires` (jsonb `{lun:{o:"09:00",f:"18:00"},…}`, jour absent = fermé) : migration `supabase/beta2.sql`.
- Le bouton « Itinéraire » (lien Google Maps, sans clé) n'apparaît que si une adresse est renseignée. L'adresse est publique : le couturier choisit de la renseigner ou non.
- Hors périmètre (V2 / lot SEO, à chiffrer à part) : actualités du couturier, réponses aux avis, synchronisation Google Business Profile, données structurées schema.org.

<!-- Le bloc ci-dessous est auto-généré par Next.js, ne pas supprimer -->
@AGENTS.md
