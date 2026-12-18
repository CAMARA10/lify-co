-- Lify&Co — migration bêta 2 : adresse et horaires (idempotente, relançable sans risque).
-- À exécuter dans Supabase → SQL Editor, avant de déployer le code correspondant.
alter table couturiers add column if not exists adresse text;
alter table couturiers add column if not exists horaires jsonb;
