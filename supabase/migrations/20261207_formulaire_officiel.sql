-- C-Tech MyAdmin v1.9 — Formulaire officiel d'inscription
alter table public.students add column if not exists nationalite text default 'Congolaise';
alter table public.students add column if not exists quartier text;
alter table public.students add column if not exists arrondissement text;
alter table public.students add column if not exists telephone2 text;
alter table public.students add column if not exists telephone3 text;
alter table public.students add column if not exists dernier_diplome text;
alter table public.students add column if not exists tuteur_profession text;
alter table public.settings add column if not exists agrement_ouverture text;

-- Coordonnées officielles (en-tête du formulaire d'inscription)
update public.settings set
  ministere = 'Ministère de l''Enseignement Supérieur',
  agrement = 'N° 0384/MESRSIT-CAB.DGESUP-DAAC',
  agrement_ouverture = 'N° 0422/MES-CAB.DGESUP-DAAC',
  telephones = '+242 06 822 91 78 / 05 557 58 32 / 06 497 03 01',
  email = 'formationctech380@gmail.com',
  facebook = coalesce(nullif(facebook, ''), 'C-Tech')
where id = 'institut';
