-- Lify&Co — données d'EXEMPLE (fictives) pour la démonstration au client.
-- Marquées demo = true. Relançable sans doublon. À supprimer avant la mise en service réelle :
--   delete from couturiers where demo = true;

insert into couturiers (nom, slug, ville_id, quartier, lat, lng, tags, description, contact, niveau_recommandation, statut, demo)
select 'Atelier Exemple Wax', 'atelier-exemple-wax-18', v.id, 'Paris 18e — Château Rouge', 48.8838, 2.3499, array['wax', 'robes', 'tenue de cérémonie']::text[], 'Fiche d''exemple. Atelier spécialisé dans la coupe du wax : robes ajustées, ensembles pagne et tenues de cérémonie. Prise de mesures sur rendez-vous, essayage intermédiaire systématique.', '+33 6 00 00 00 01', 'coup de cœur', 'publié', true
from villes v where v.slug = 'paris'
on conflict (ville_id, slug) do nothing;

insert into temoignages (couturier_id, texte, auteur)
select c.id, 'Exemple de témoignage : tissu respecté, délai tenu et finitions soignées.', 'Cliente (exemple)' from couturiers c where c.slug = 'atelier-exemple-wax-18'
and not exists (select 1 from temoignages x where x.couturier_id = c.id and x.texte = 'Exemple de témoignage : tissu respecté, délai tenu et finitions soignées.');

insert into couturiers (nom, slug, ville_id, quartier, lat, lng, tags, description, contact, niveau_recommandation, statut, demo)
select 'Maison Exemple Bazin', 'maison-exemple-bazin-20', v.id, 'Paris 20e — Belleville', 48.8722, 2.3844, array['bazin', 'boubou', 'homme']::text[], 'Fiche d''exemple. Spécialiste du bazin riche et du boubou brodé pour homme. Broderie réalisée sur place, devis détaillé avant toute découpe de tissu.', '+33 6 00 00 00 02', 'recommandé', 'publié', true
from villes v where v.slug = 'paris'
on conflict (ville_id, slug) do nothing;

insert into couturiers (nom, slug, ville_id, quartier, lat, lng, tags, description, contact, niveau_recommandation, statut, demo)
select 'Couture Exemple Mariage', 'couture-exemple-mariage-11', v.id, 'Paris 11e — Oberkampf', 48.8649, 2.3796, array['tenue de mariage', 'wax', 'sur mesure']::text[], 'Fiche d''exemple. Tenues de mariage et de cortège assorties, coordination de plusieurs invités. Planning de fabrication partagé avec la cliente.', '+33 6 00 00 00 03', 'recommandé', 'publié', true
from villes v where v.slug = 'paris'
on conflict (ville_id, slug) do nothing;

insert into temoignages (couturier_id, texte, auteur)
select c.id, 'Exemple de témoignage : cortège habillé de façon cohérente, retouches rapides.', 'Mariée (exemple)' from couturiers c where c.slug = 'couture-exemple-mariage-11'
and not exists (select 1 from temoignages x where x.couturier_id = c.id and x.texte = 'Exemple de témoignage : cortège habillé de façon cohérente, retouches rapides.');

insert into couturiers (nom, slug, ville_id, quartier, lat, lng, tags, description, contact, niveau_recommandation, statut, demo)
select 'Studio Exemple Retouches', 'studio-exemple-retouches-10', v.id, 'Paris 10e — Strasbourg Saint-Denis', 48.8708, 2.3547, array['retouches', 'wax', 'ajustements']::text[], 'Fiche d''exemple. Retouches et ajustements de vêtements en tissus africains, y compris reprise de pièces anciennes.', '+33 6 00 00 00 04', 'sélection', 'publié', true
from villes v where v.slug = 'paris'
on conflict (ville_id, slug) do nothing;

insert into couturiers (nom, slug, ville_id, quartier, lat, lng, tags, description, contact, niveau_recommandation, statut, demo)
select 'Atelier Exemple Enfants', 'atelier-exemple-enfants-19', v.id, 'Paris 19e — Stalingrad', 48.8845, 2.3703, array['enfants', 'wax', 'tenue de fête']::text[], 'Fiche d''exemple. Tenues d''enfants et de fêtes de famille, coupes évolutives pour grandir avec l''enfant.', '+33 6 00 00 00 05', 'sélection', 'publié', true
from villes v where v.slug = 'paris'
on conflict (ville_id, slug) do nothing;

insert into couturiers (nom, slug, ville_id, quartier, lat, lng, tags, description, contact, niveau_recommandation, statut, demo)
select 'Atelier Exemple Pagne', 'atelier-exemple-pagne-aubervilliers', v.id, 'Aubervilliers — Quatre-Chemins', 48.9099, 2.3834, array['wax', 'pagne', 'ensembles']::text[], 'Fiche d''exemple. Ensembles en pagne et wax pour femme, fabrication à partir de tissus apportés par la cliente. Devis remis par écrit.', '+33 6 00 00 00 06', 'recommandé', 'publié', true
from villes v where v.slug = 'aubervilliers'
on conflict (ville_id, slug) do nothing;

insert into temoignages (couturier_id, texte, auteur)
select c.id, 'Exemple de témoignage : conseil honnête sur le métrage de tissu à acheter.', 'Cliente (exemple)' from couturiers c where c.slug = 'atelier-exemple-pagne-aubervilliers'
and not exists (select 1 from temoignages x where x.couturier_id = c.id and x.texte = 'Exemple de témoignage : conseil honnête sur le métrage de tissu à acheter.');

insert into couturiers (nom, slug, ville_id, quartier, lat, lng, tags, description, contact, niveau_recommandation, statut, demo)
select 'Maison Exemple Bazin Brodé', 'maison-exemple-bazin-aubervilliers', v.id, 'Aubervilliers — Centre', 48.9146, 2.3812, array['bazin', 'broderie', 'homme']::text[], 'Fiche d''exemple. Bazin brodé main et machine, tenues d''homme pour cérémonies. Délai annoncé de trois semaines.', '+33 6 00 00 00 07', 'coup de cœur', 'publié', true
from villes v where v.slug = 'aubervilliers'
on conflict (ville_id, slug) do nothing;

insert into couturiers (nom, slug, ville_id, quartier, lat, lng, tags, description, contact, niveau_recommandation, statut, demo)
select 'Couture Exemple Sur Mesure', 'couture-exemple-sur-mesure-aubervilliers', v.id, 'Aubervilliers — Fort d''Aubervilliers', 48.9162, 2.4032, array['sur mesure', 'robes', 'wax']::text[], 'Fiche d''exemple. Créations sur mesure à partir de croquis ou de photos d''inspiration fournis par la cliente.', '+33 6 00 00 00 08', 'sélection', 'publié', true
from villes v where v.slug = 'aubervilliers'
on conflict (ville_id, slug) do nothing;

