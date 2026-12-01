-- =====================================================================
--  Emploi du temps au format C-Tech :
--  cours datés (semaine par semaine), groupes de filières, jours fériés,
--  calendrier de formation par session, en-tête/pied des documents officiels
-- =====================================================================

-- Sigle des filières (AD, SB, ARH, GC, OGC, LGS, CIT, MRI, VP…)
alter table public.filieres add column if not exists sigle text;
update public.filieres f set sigle = v.sigle from (values
  ('fil-assist-direction','AD'), ('fil-secretariat','SB'), ('fil-assist-rh','ARH'), ('fil-commerce-intl','CIT'),
  ('fil-gestion-compta','GC'), ('fil-caisse','OGC'), ('fil-logistique','LGS'), ('fil-pharmacie','VP'),
  ('fil-delegation-med','DM'), ('fil-reseaux-sys','ARS'), ('fil-bdd','ABD'), ('fil-maintenance','MRI'),
  ('fil-design','DG'), ('fil-dev-web','DW'), ('fil-video','CMV'), ('fil-architecture','ARCH'),
  ('fil-topographie','TOPO'), ('fil-geotechnique','GEO'), ('fil-structure','STR')
) as v(id, sigle) where f.id = v.id and f.sigle is null;

-- Cours datés + groupes (plusieurs filières suivent le même cours, ex. « AD & SB »)
alter table public.schedules add column if not exists date date;
alter table public.schedules add column if not exists filiere_ids text[];
alter table public.schedules alter column jour drop not null;
update public.schedules set filiere_ids = array[filiere_id] where filiere_ids is null;
create index if not exists schedules_site_date_idx on public.schedules(site_id, date);

-- Conversion des anciens créneaux « semaine type » en cours datés sur le mois en cours
insert into public.schedules (site_id, filiere_id, filiere_ids, session_id, date, jour, heure_debut, heure_fin, module, formateur, salle)
select s.site_id, s.filiere_id, s.filiere_ids, s.session_id, d::date, s.jour, s.heure_debut, s.heure_fin, s.module, s.formateur, s.salle
from public.schedules s
cross join generate_series(date_trunc('month', current_date), date_trunc('month', current_date) + interval '1 month - 1 day', interval '1 day') d
where s.date is null and s.jour is not null and extract(isodow from d) = s.jour;
delete from public.schedules where date is null;

-- Jours fériés et événements (site_id null = tous les sites)
create table if not exists public.jours_feries (
  id text primary key default gen_random_uuid()::text,
  date date not null,
  libelle text not null,
  type text not null default 'ferie' check (type in ('ferie','evenement','fermeture')),
  site_id text references public.sites(id) on delete cascade,
  created_at timestamptz default now(), updated_at timestamptz
);
create index if not exists jours_feries_date_idx on public.jours_feries(date);
alter table public.jours_feries enable row level security;
drop policy if exists jours_feries_select on public.jours_feries;
drop policy if exists jours_feries_write on public.jours_feries;
create policy jours_feries_select on public.jours_feries for select to authenticated using (true);
create policy jours_feries_write on public.jours_feries for all to authenticated
  using (public.is_super() or (site_id is not null and public.can_write(site_id, 'emploi_temps', 'u')))
  with check (public.is_super() or (site_id is not null and public.can_write(site_id, 'emploi_temps', 'c')));

-- Jours fériés légaux de la République du Congo
insert into public.jours_feries (id, date, libelle) values
  ('jf-2026-11-01','2026-11-01','Toussaint'), ('jf-2026-11-28','2026-11-28','Fête de la République'),
  ('jf-2026-12-25','2026-12-25','Noël'), ('jf-2027-01-01','2027-01-01','Jour de l''an'),
  ('jf-2027-03-29','2027-03-29','Lundi de Pâques'), ('jf-2027-05-01','2027-05-01','Fête du Travail'),
  ('jf-2027-05-06','2027-05-06','Ascension'), ('jf-2027-05-17','2027-05-17','Lundi de Pentecôte'),
  ('jf-2027-06-10','2027-06-10','Fête de la Réconciliation'), ('jf-2027-08-15','2027-08-15','Fête de l''Indépendance'),
  ('jf-2027-11-01','2027-11-01','Toussaint'), ('jf-2027-11-28','2027-11-28','Fête de la République'),
  ('jf-2027-12-25','2027-12-25','Noël')
on conflict (id) do nothing;

-- Calendrier de formation de chaque session (phases, congés, évaluations…)
alter table public.sessions add column if not exists calendrier jsonb not null default '{}'::jsonb;

-- En-tête / pied de page des documents officiels
alter table public.settings add column if not exists ministere text;
alter table public.settings add column if not exists facebook text;
alter table public.settings add column if not exists note_emploi_temps text;
update public.settings set
  ministere = coalesce(ministere, 'Ministère de l''Enseignement Technique et Professionnel'),
  facebook = coalesce(facebook, 'C-Tech'),
  note_emploi_temps = coalesce(note_emploi_temps, 'Pour des raisons organisationnelles, cet emploi du temps peut être modifié.' || chr(10) || 'L''accès à la salle est interdit 30 minutes après le début du cours.')
where id = 'institut';

-- Temps réel
do $$ begin
  begin execute 'alter publication supabase_realtime add table public.jours_feries'; exception when others then null; end;
end $$;

-- Session Octobre 2026 et son calendrier officiel (document « Calendrier de formation professionnelle »)
insert into public.sessions (id, nom, date_debut, date_fin, statut, calendrier) values
('ses-2026-10', 'Session Octobre 2026', '2026-10-05', '2027-04-26', 'en_cours', '{
  "lancement": "2026-10-05",
  "debut_cours": "2026-10-06",
  "phase1_fin": "2027-01-09",
  "conge_mi": ["2027-01-11", "2027-01-16"],
  "eval_mi": ["2027-01-18", "2027-01-23"],
  "reprise": "2027-01-25",
  "fin_cours": "2027-04-10",
  "conge_fin": ["2027-04-12", "2027-04-17"],
  "eval_fin": ["2027-04-19", "2027-04-24"],
  "expose": ["2027-04-26", "2027-05-01"],
  "publication": "2027-06-01",
  "ceremonie": null
}'::jsonb)
on conflict (id) do nothing;
-- Libellé de la session créée à l'installation (mois écrit en anglais par erreur)
update public.sessions set nom = 'Session Décembre 2026' where id = 'ses-202612' and nom = 'Session December 2026';
