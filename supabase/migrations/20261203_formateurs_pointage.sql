-- =====================================================================
--  Scolarité : formateurs, cours, suivi des cours (cahier d'émargement),
--  pointage des formateurs (lié aux Finances)
-- =====================================================================

-- Formateurs (peuvent intervenir sur un ou plusieurs sites)
create table if not exists public.formateurs (
  id text primary key default gen_random_uuid()::text,
  civilite text default 'M.' check (civilite in ('M.', 'Mme', 'Mlle', 'Dr', 'Ing.')),
  nom text not null,
  prenom text,
  telephone text, email text, adresse text,
  specialites text,
  site_ids text[] not null default '{}',
  taux_seance integer,            -- null = taux par défaut de l'institut (Paramètres)
  mode_paiement text default 'especes',
  photo text, observations text,
  actif boolean not null default true,
  created_at timestamptz default now(), updated_at timestamptz
);
create index if not exists formateurs_sites_idx on public.formateurs using gin (site_ids);

-- Cours (catalogue des modules ; un cours peut être suivi par une ou plusieurs filières)
create table if not exists public.cours (
  id text primary key default gen_random_uuid()::text,
  intitule text not null,
  code text,
  filiere_ids text[] not null default '{}',
  volume_horaire numeric,         -- heures prévues
  formateur_id text references public.formateurs(id) on delete set null,
  description text,
  actif boolean not null default true,
  created_at timestamptz default now(), updated_at timestamptz
);
create index if not exists cours_filieres_idx on public.cours using gin (filiere_ids);

-- Emploi du temps : lien vers le cours et le formateur
alter table public.schedules add column if not exists cours_id text references public.cours(id) on delete set null;
alter table public.schedules add column if not exists formateur_id text references public.formateurs(id) on delete set null;

-- Suivi des cours : cahier d'émargement
create table if not exists public.emargements (
  id text primary key default gen_random_uuid()::text,
  site_id text not null references public.sites(id),
  session_id text references public.sessions(id),
  schedule_id text references public.schedules(id) on delete set null,
  date date not null,
  heure_debut text not null, heure_fin text not null,
  filiere_ids text[] not null default '{}',
  cours_id text references public.cours(id) on delete set null,
  module text not null,
  formateur_id text references public.formateurs(id) on delete set null,
  formateur text,
  chapitre text,
  points_abordes text,
  observation text,
  nb_presents integer,
  saisi_par text,
  created_at timestamptz default now(), updated_at timestamptz
);
create index if not exists emargements_site_date_idx on public.emargements(site_id, date);

-- Pointage des formateurs : 1 séance = 2 h = 5 000 FCFA par défaut (modifiable)
create table if not exists public.pointages (
  id text primary key default gen_random_uuid()::text,
  site_id text not null references public.sites(id),
  formateur_id text not null references public.formateurs(id) on delete restrict,
  emargement_id text references public.emargements(id) on delete set null,
  schedule_id text references public.schedules(id) on delete set null,
  date date not null,
  heure_debut text, heure_fin text,
  module text, filiere_ids text[] not null default '{}',
  nb_seances numeric not null default 1 check (nb_seances >= 0),
  taux integer not null default 5000 check (taux >= 0),
  montant integer not null check (montant >= 0),
  statut text not null default 'a_payer' check (statut in ('a_payer', 'paye')),
  expense_id text references public.expenses(id) on delete set null,
  date_paiement date,
  observation text,
  saisi_par text,
  created_at timestamptz default now(), updated_at timestamptz
);
create index if not exists pointages_formateur_idx on public.pointages(formateur_id, date);
create index if not exists pointages_site_idx on public.pointages(site_id, date);
create unique index if not exists pointages_emargement_key on public.pointages(emargement_id) where emargement_id is not null;

-- Paramètres : tarif et durée d'une séance
alter table public.settings add column if not exists taux_seance integer default 5000;
alter table public.settings add column if not exists duree_seance_min integer default 120;
update public.settings set taux_seance = coalesce(taux_seance, 5000), duree_seance_min = coalesce(duree_seance_min, 120) where id = 'institut';

-- ---------------------------------------------------------------------
-- Sécurité (RLS)
-- ---------------------------------------------------------------------
alter table public.formateurs  enable row level security;
alter table public.cours       enable row level security;
alter table public.emargements enable row level security;
alter table public.pointages   enable row level security;

drop policy if exists formateurs_select on public.formateurs;
drop policy if exists formateurs_insert on public.formateurs;
drop policy if exists formateurs_update on public.formateurs;
drop policy if exists formateurs_delete on public.formateurs;
create policy formateurs_select on public.formateurs for select to authenticated
  using (public.is_super() or public.auth_site() = any(site_ids));
create policy formateurs_insert on public.formateurs for insert to authenticated
  with check (public.is_super() or (public.auth_site() = any(site_ids) and public.has_perm('formateurs', 'c')));
create policy formateurs_update on public.formateurs for update to authenticated
  using (public.is_super() or (public.auth_site() = any(site_ids) and public.has_perm('formateurs', 'u')))
  with check (public.is_super() or (public.auth_site() = any(site_ids) and public.has_perm('formateurs', 'u')));
create policy formateurs_delete on public.formateurs for delete to authenticated
  using (public.is_super() or (public.auth_site() = any(site_ids) and public.has_perm('formateurs', 'd')));

drop policy if exists cours_select on public.cours;
drop policy if exists cours_insert on public.cours;
drop policy if exists cours_update on public.cours;
drop policy if exists cours_delete on public.cours;
create policy cours_select on public.cours for select to authenticated using (true);
create policy cours_insert on public.cours for insert to authenticated with check (public.has_perm('cours', 'c'));
create policy cours_update on public.cours for update to authenticated using (public.has_perm('cours', 'u')) with check (public.has_perm('cours', 'u'));
create policy cours_delete on public.cours for delete to authenticated using (public.has_perm('cours', 'd'));

do $$
declare r record;
begin
  for r in select * from (values ('emargements', 'emargement'), ('pointages', 'pointage')) as v(t, m) loop
    execute format('drop policy if exists "%1$s_select" on public.%1$s', r.t);
    execute format('drop policy if exists "%1$s_insert" on public.%1$s', r.t);
    execute format('drop policy if exists "%1$s_update" on public.%1$s', r.t);
    execute format('drop policy if exists "%1$s_delete" on public.%1$s', r.t);
    execute format('create policy "%1$s_select" on public.%1$s for select to authenticated using (public.can_read_site(site_id))', r.t);
    execute format('create policy "%1$s_insert" on public.%1$s for insert to authenticated with check (public.can_write(site_id, %2$L, ''c''))', r.t, r.m);
    execute format('create policy "%1$s_update" on public.%1$s for update to authenticated using (public.can_write(site_id, %2$L, ''u'')) with check (public.can_write(site_id, %2$L, ''u''))', r.t, r.m);
    execute format('create policy "%1$s_delete" on public.%1$s for delete to authenticated using (public.can_write(site_id, %2$L, ''d''))', r.t, r.m);
  end loop;
end $$;

-- Le paiement d'un pointage (création du décaissement) est autorisé à qui peut créer des décaissements
drop policy if exists pointages_update_paiement on public.pointages;
create policy pointages_update_paiement on public.pointages for update to authenticated
  using (public.can_write(site_id, 'decaissements', 'c')) with check (public.can_write(site_id, 'decaissements', 'c'));

do $$
declare t text;
begin
  foreach t in array array['formateurs', 'cours', 'emargements', 'pointages'] loop
    begin execute format('alter publication supabase_realtime add table public.%I', t); exception when others then null; end;
  end loop;
end $$;

-- Reprise de l'existant : formateurs et cours déjà saisis dans l'emploi du temps
insert into public.formateurs (civilite, nom, site_ids)
select case when f ~* '^(mme|madame)' then 'Mme' when f ~* '^mlle' then 'Mlle' else 'M.' end,
       upper(trim(regexp_replace(f, '^(M\.|Mme\.?|Mlle\.?|Madame|Monsieur)\s*', '', 'i'))),
       array_agg(distinct site_id)
from (select trim(formateur) f, site_id from public.schedules where coalesce(trim(formateur), '') <> '' and formateur_id is null) s
group by 1, 2
on conflict do nothing;
update public.schedules s set formateur_id = f.id
from public.formateurs f
where s.formateur_id is null and coalesce(trim(s.formateur), '') <> ''
  and upper(trim(regexp_replace(trim(s.formateur), '^(M\.|Mme\.?|Mlle\.?|Madame|Monsieur)\s*', '', 'i'))) = f.nom;

insert into public.cours (intitule, filiere_ids)
select module, array(select distinct unnest(array_agg_ids)) from (
  select trim(module) module, array_agg(fid) array_agg_ids
  from public.schedules, unnest(coalesce(filiere_ids, array[filiere_id])) fid
  where coalesce(trim(module), '') <> '' and cours_id is null group by 1
) m
where not exists (select 1 from public.cours c where lower(c.intitule) = lower(m.module));
update public.schedules s set cours_id = c.id from public.cours c
where s.cours_id is null and lower(trim(s.module)) = lower(c.intitule);
