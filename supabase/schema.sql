-- À exécuter dans Supabase > SQL Editor, une fois le projet Supabase créé.

create table villes (
  id uuid primary key default gen_random_uuid(),
  nom text not null,
  slug text not null unique
);

create table couturiers (
  id uuid primary key default gen_random_uuid(),
  nom text not null,
  ville_id uuid references villes(id) not null,
  lat double precision not null,
  lng double precision not null,
  tags text[] default '{}',
  description text,
  photos text[] default '{}',
  contact text,
  niveau_recommandation text default 'sélection',
  statut text default 'brouillon' check (statut in ('brouillon', 'publié')),
  created_at timestamptz default now()
);

create table temoignages (
  id uuid primary key default gen_random_uuid(),
  couturier_id uuid references couturiers(id) not null,
  texte text not null,
  auteur text
);

-- Villes de lancement
insert into villes (nom, slug) values
  ('Paris', 'paris'),
  ('La Courneuve', 'la-courneuve');
