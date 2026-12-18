-- Lify&Co — migration MVP (V1 démonstration)
-- Idempotente et NON destructive : peut être relancée sans perdre de données.
-- À exécuter dans Supabase > SQL Editor, APRÈS schema_corrige.sql.

-- 1. Colonnes ajoutées aux couturiers -------------------------------------
alter table couturiers add column if not exists slug text;
alter table couturiers add column if not exists quartier text;
alter table couturiers add column if not exists demo boolean not null default false;

update couturiers
   set slug = trim(both '-' from lower(regexp_replace(nom, '[^a-zA-Z0-9]+', '-', 'g')))
 where slug is null;

alter table couturiers alter column slug set not null;
create unique index if not exists couturiers_ville_slug_uniq on couturiers (ville_id, slug);

-- 2. Nouvelles tables -------------------------------------------------------
create table if not exists commentaires (
  id uuid primary key default gen_random_uuid(),
  couturier_id uuid not null references couturiers(id) on delete cascade,
  auteur text not null check (char_length(auteur) between 2 and 60),
  texte text not null check (char_length(texte) between 5 and 600),
  statut text not null default 'en_attente' check (statut in ('en_attente','publié','refusé')),
  visiteur_id uuid not null,
  trace_id text not null,
  created_at timestamptz not null default now()
);
create index if not exists commentaires_couturier_statut on commentaires (couturier_id, statut);

create table if not exists likes (
  couturier_id uuid not null references couturiers(id) on delete cascade,
  visiteur_id uuid not null,
  trace_id text not null,
  created_at timestamptz not null default now(),
  primary key (couturier_id, visiteur_id)
);

create table if not exists cles_souscription (
  id uuid primary key default gen_random_uuid(),
  couturier_id uuid not null references couturiers(id) on delete cascade,
  libelle text not null default 'Abonnement',
  cle_hash text not null unique,   -- SHA-256 : la clé en clair n'est jamais stockée
  actif boolean not null default true,
  created_at timestamptz not null default now()
);

-- 3. Sécurité (RLS) ----------------------------------------------------------
-- L'application écrit et lit via la clé service_role, côté serveur uniquement.
-- La clé publique (anon) ne peut lire que le catalogue publié.
alter table villes enable row level security;
alter table couturiers enable row level security;
alter table temoignages enable row level security;
alter table commentaires enable row level security;
alter table likes enable row level security;
alter table cles_souscription enable row level security;

drop policy if exists "Lecture publique des villes" on villes;
drop policy if exists "Lecture publique des couturiers" on couturiers;
drop policy if exists "Lecture publique des témoignages" on temoignages;

create policy "Lecture publique des villes" on villes for select using (true);
create policy "Lecture des couturiers publiés" on couturiers for select using (statut = 'publié');
create policy "Lecture des témoignages publiés" on temoignages for select
  using (exists (select 1 from couturiers c where c.id = couturier_id and c.statut = 'publié'));
-- commentaires, likes, cles_souscription : aucune policy = inaccessibles à la clé anon.

-- 4. Stockage des photos ---------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('photos', 'photos', true)
on conflict (id) do nothing;

-- 5. Zone de lancement ------------------------------------------------------------
insert into villes (nom, slug) values ('Aubervilliers', 'aubervilliers')
on conflict (slug) do nothing;
