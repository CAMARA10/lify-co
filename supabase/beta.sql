-- Lify&Co — migration bêta (idempotente, relançable sans risque).
-- À exécuter dans Supabase → SQL Editor, après mvp.sql.

-- 1. Identité du couturier (personne) et vidéo de présentation
alter table couturiers add column if not exists prenom text;
alter table couturiers add column if not exists nom_famille text;
alter table couturiers add column if not exists video_url text;

-- 2. Centre de chaque ville : position par défaut quand un couturier change de ville
alter table villes add column if not exists lat double precision;
alter table villes add column if not exists lng double precision;
update villes set lat = 48.8566, lng = 2.3522 where slug = 'paris' and lat is null;
update villes set lat = 48.9146, lng = 2.3834 where slug = 'aubervilliers' and lat is null;

-- 3. Ville abandonnée (décision : Paris et Aubervilliers) : retirée seulement si elle est vide
delete from villes v
where v.slug = 'la-courneuve'
  and not exists (select 1 from couturiers c where c.ville_id = v.id);
