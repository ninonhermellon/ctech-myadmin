-- =====================================================================
--  Institut C-Tech — Schéma Supabase (PostgreSQL)
--  À exécuter dans Supabase > SQL Editor (une seule fois), puis seed.sql
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Référentiel (commun à tous les sites)
-- ---------------------------------------------------------------------
create table if not exists public.settings (
  id text primary key default 'institut',
  nom text, nom_long text, agrement text, slogan text, telephones text, email text,
  devise text default 'FCFA', directeur text, theme_couleur text, annonce_tv text,
  created_at timestamptz default now(), updated_at timestamptz
);

create table if not exists public.sites (
  id text primary key default gen_random_uuid()::text,
  code text not null unique,
  nom text not null,
  ville text not null,
  adresse text, telephone text,
  actif boolean not null default true,
  created_at timestamptz default now(), updated_at timestamptz
);

create table if not exists public.secteurs (
  id text primary key default gen_random_uuid()::text,
  nom text not null, icone text default 'fa-briefcase', couleur text default '#1e4fa1',
  frais_inscription integer not null default 0, mensualite integer not null default 0, ordre integer default 9,
  created_at timestamptz default now(), updated_at timestamptz
);

create table if not exists public.filieres (
  id text primary key default gen_random_uuid()::text,
  secteur_id text not null references public.secteurs(id) on delete restrict,
  nom text not null,
  duree_mois integer not null default 6 check (duree_mois between 1 and 36),
  frais_inscription integer, mensualite integer,
  actif boolean not null default true,
  created_at timestamptz default now(), updated_at timestamptz
);

create table if not exists public.sessions (
  id text primary key default gen_random_uuid()::text,
  nom text not null, date_debut date not null, date_fin date,
  statut text not null default 'planifiee' check (statut in ('planifiee','en_cours','cloturee')),
  created_at timestamptz default now(), updated_at timestamptz
);

-- ---------------------------------------------------------------------
-- Utilisateurs (profil lié à auth.users)
-- role : super_admin | admin | standard
-- permissions (standard) : {"inscriptions":"rc","encaissements":"rcu", ...}
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  nom_complet text not null default '',
  telephone text, fonction text, photo text,
  role text not null default 'standard' check (role in ('super_admin','admin','standard')),
  site_id text references public.sites(id) on delete set null,
  permissions jsonb not null default '{}'::jsonb,
  actif boolean not null default true,
  created_at timestamptz default now(), updated_at timestamptz,
  constraint site_obligatoire check (role = 'super_admin' or site_id is not null)
);

-- ---------------------------------------------------------------------
-- Données cloisonnées par site
-- ---------------------------------------------------------------------
create table if not exists public.students (
  id text primary key default gen_random_uuid()::text,
  matricule text not null unique,
  nom text not null, prenom text not null, sexe text check (sexe in ('F','M')),
  date_naissance date, lieu_naissance text, telephone text, email text, adresse text, niveau_etude text,
  tuteur_nom text, tuteur_telephone text,
  site_id text not null references public.sites(id),
  filiere_id text not null references public.filieres(id),
  session_id text references public.sessions(id),
  duree_mois integer not null default 6,
  date_inscription date not null default current_date,
  statut text not null default 'actif' check (statut in ('preinscrit','actif','suspendu','diplome','abandon')),
  photo text, observations text,
  created_at timestamptz default now(), updated_at timestamptz
);
create index if not exists students_site_idx on public.students(site_id);
create index if not exists students_filiere_idx on public.students(filiere_id);

create table if not exists public.payments (            -- Encaissements
  id text primary key default gen_random_uuid()::text,
  recu_no text not null unique,
  student_id text references public.students(id) on delete cascade,
  site_id text not null references public.sites(id),
  type text not null check (type in ('inscription','mensualite','examen','diplome','tenue','autre')),
  montant integer not null check (montant > 0),
  mois_index integer, mode text not null default 'especes', reference text,
  date_paiement date not null default current_date,
  libelle text, payeur text, encaisse_par text,
  created_at timestamptz default now(), updated_at timestamptz
);
create index if not exists payments_site_date_idx on public.payments(site_id, date_paiement);
create index if not exists payments_student_idx on public.payments(student_id);

create table if not exists public.expenses (            -- Décaissements
  id text primary key default gen_random_uuid()::text,
  piece_no text not null unique,
  site_id text not null references public.sites(id),
  categorie text not null default 'autre',
  libelle text not null, montant integer not null check (montant > 0),
  beneficiaire text, mode text default 'especes', date_depense date not null default current_date,
  justificatif text, saisi_par text,
  created_at timestamptz default now(), updated_at timestamptz
);
create index if not exists expenses_site_date_idx on public.expenses(site_id, date_depense);

create table if not exists public.schedules (           -- Emploi du temps
  id text primary key default gen_random_uuid()::text,
  site_id text not null references public.sites(id),
  filiere_id text not null references public.filieres(id),
  session_id text references public.sessions(id),
  jour integer not null check (jour between 0 and 6),
  heure_debut text not null, heure_fin text not null,
  module text not null, formateur text, salle text,
  created_at timestamptz default now(), updated_at timestamptz
);

create table if not exists public.evaluations (         -- Devoirs, examens, exposés
  id text primary key default gen_random_uuid()::text,
  site_id text not null references public.sites(id),
  filiere_id text not null references public.filieres(id),
  session_id text references public.sessions(id),
  type text not null check (type in ('devoir','expose','examen_mi','examen_fin')),
  titre text not null, module text not null, date date not null,
  coefficient numeric not null default 1, bareme numeric not null default 20,
  statut text not null default 'planifie' check (statut in ('planifie','corrige')),
  description text,
  created_at timestamptz default now(), updated_at timestamptz
);

create table if not exists public.grades (
  id text primary key default gen_random_uuid()::text,
  evaluation_id text not null references public.evaluations(id) on delete cascade,
  student_id text not null references public.students(id) on delete cascade,
  site_id text not null references public.sites(id),
  note numeric not null check (note >= 0), appreciation text,
  created_at timestamptz default now(), updated_at timestamptz,
  unique (evaluation_id, student_id)
);

create table if not exists public.diplomas (
  id text primary key default gen_random_uuid()::text,
  numero text not null unique,
  student_id text not null references public.students(id) on delete cascade,
  site_id text not null references public.sites(id),
  type text not null check (type in ('CQP','DQP')),
  moyenne numeric, mention text, date_delivrance date not null default current_date,
  statut text not null default 'edite' check (statut in ('edite','remis')),
  created_at timestamptz default now(), updated_at timestamptz
);

create table if not exists public.activity (            -- Journal d'activité
  id text primary key default gen_random_uuid()::text,
  action text not null, table_name text, label text,
  user_id uuid references auth.users(id) on delete set null, user_name text,
  site_id text references public.sites(id) on delete set null,
  created_at timestamptz default now(), updated_at timestamptz
);
create index if not exists activity_created_idx on public.activity(created_at desc);

-- ---------------------------------------------------------------------
-- Fonctions d'autorisation (SECURITY DEFINER pour éviter la récursion RLS)
-- ---------------------------------------------------------------------
create or replace function public.auth_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid() and actif
$$;

create or replace function public.auth_site() returns text
language sql stable security definer set search_path = public as $$
  select site_id from public.profiles where id = auth.uid() and actif
$$;

create or replace function public.is_super() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select role = 'super_admin' from public.profiles where id = auth.uid() and actif), false)
$$;

-- Droit sur un module : act ∈ r,c,u,d
create or replace function public.has_perm(module text, act text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((
    select case
      when p.role in ('super_admin','admin') then true
      else coalesce(position(act in coalesce(p.permissions ->> module, '')) > 0, false)
    end
    from public.profiles p where p.id = auth.uid() and p.actif
  ), false)
$$;

-- Peut lire les données d'un site (tout membre actif du site, ou super admin)
create or replace function public.can_read_site(s text) returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_super() or (s is not null and s = public.auth_site())
$$;

-- Peut écrire sur un site pour un module donné
create or replace function public.can_write(s text, module text, act text) returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_super() or (s = public.auth_site() and public.has_perm(module, act))
$$;

-- ---------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------
alter table public.settings   enable row level security;
alter table public.sites      enable row level security;
alter table public.secteurs   enable row level security;
alter table public.filieres   enable row level security;
alter table public.sessions   enable row level security;
alter table public.profiles   enable row level security;
alter table public.students   enable row level security;
alter table public.payments   enable row level security;
alter table public.expenses   enable row level security;
alter table public.schedules  enable row level security;
alter table public.evaluations enable row level security;
alter table public.grades     enable row level security;
alter table public.diplomas   enable row level security;
alter table public.activity   enable row level security;

-- Référentiel : lecture pour tout utilisateur connecté, écriture super admin
do $$
declare t text;
begin
  foreach t in array array['settings','secteurs','filieres','sessions'] loop
    execute format('drop policy if exists "%1$s_select" on public.%1$s', t);
    execute format('drop policy if exists "%1$s_write" on public.%1$s', t);
    execute format('create policy "%1$s_select" on public.%1$s for select to authenticated using (true)', t);
    execute format('create policy "%1$s_write" on public.%1$s for all to authenticated using (public.is_super()) with check (public.is_super())', t);
  end loop;
end $$;

-- Sites : lecture pour tous, création/suppression super admin, modification par l'admin de son site
drop policy if exists sites_select on public.sites;
drop policy if exists sites_insert on public.sites;
drop policy if exists sites_update on public.sites;
drop policy if exists sites_delete on public.sites;
create policy sites_select on public.sites for select to authenticated using (true);
create policy sites_insert on public.sites for insert to authenticated with check (public.is_super());
create policy sites_update on public.sites for update to authenticated
  using (public.is_super() or (public.auth_role() = 'admin' and id = public.auth_site()))
  with check (public.is_super() or (public.auth_role() = 'admin' and id = public.auth_site()));
create policy sites_delete on public.sites for delete to authenticated using (public.is_super());

-- Tables cloisonnées : (table, module)
do $$
declare r record;
begin
  for r in select * from (values
    ('students','inscriptions'), ('payments','encaissements'), ('expenses','decaissements'),
    ('schedules','emploi_temps'), ('evaluations','evaluations'), ('grades','evaluations'), ('diplomas','diplomes')
  ) as v(t, m) loop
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

-- Cas particuliers inter-modules
drop policy if exists students_update_diplome on public.students;
create policy students_update_diplome on public.students for update to authenticated
  using (public.can_write(site_id, 'diplomes', 'c')) with check (public.can_write(site_id, 'diplomes', 'c'));
drop policy if exists grades_insert_eval_u on public.grades;
create policy grades_insert_eval_u on public.grades for insert to authenticated with check (public.can_write(site_id, 'evaluations', 'u'));
drop policy if exists grades_delete_eval_u on public.grades;
create policy grades_delete_eval_u on public.grades for delete to authenticated using (public.can_write(site_id, 'evaluations', 'u'));
drop policy if exists evaluations_corrige on public.evaluations;
create policy evaluations_corrige on public.evaluations for update to authenticated
  using (public.can_write(site_id, 'evaluations', 'c')) with check (public.can_write(site_id, 'evaluations', 'c'));

-- Journal d'activité
drop policy if exists activity_select on public.activity;
drop policy if exists activity_insert on public.activity;
create policy activity_select on public.activity for select to authenticated using (public.is_super() or site_id = public.auth_site());
create policy activity_insert on public.activity for insert to authenticated with check (user_id = auth.uid());

-- Profils
drop policy if exists profiles_select on public.profiles;
drop policy if exists profiles_update on public.profiles;
create policy profiles_select on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_super() or site_id = public.auth_site());
create policy profiles_update on public.profiles for update to authenticated
  using (public.is_super() or (site_id = public.auth_site() and role = 'standard' and public.has_perm('utilisateurs','u')))
  with check (public.is_super() or (site_id = public.auth_site() and role = 'standard' and public.has_perm('utilisateurs','u')));
-- insert / delete : uniquement via l'Edge Function admin-users (service role)

-- Garde-fou contre l'élévation de privilèges
create or replace function public.profiles_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or public.is_super() then return new; end if;
  if new.id = auth.uid() and (new.role <> old.role or new.permissions is distinct from old.permissions or new.actif <> old.actif or new.site_id is distinct from old.site_id) then
    raise exception 'Vous ne pouvez pas modifier vos propres droits.';
  end if;
  if new.role <> 'standard' or new.site_id is distinct from public.auth_site() then
    raise exception 'Modification non autorisée.';
  end if;
  new.email := old.email;
  return new;
end $$;
drop trigger if exists profiles_guard on public.profiles;
create trigger profiles_guard before update on public.profiles for each row execute function public.profiles_guard();

-- Création automatique du profil à l'inscription d'un utilisateur Auth
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, nom_complet, telephone, fonction, role, site_id, permissions, actif)
  values (
    new.id, new.email,
    coalesce(new.raw_user_meta_data ->> 'nom_complet', split_part(new.email, '@', 1)),
    new.raw_user_meta_data ->> 'telephone',
    new.raw_user_meta_data ->> 'fonction',
    coalesce(new.raw_user_meta_data ->> 'role', 'standard'),
    new.raw_user_meta_data ->> 'site_id',
    coalesce(new.raw_user_meta_data -> 'permissions', '{}'::jsonb),
    coalesce((new.raw_user_meta_data ->> 'actif')::boolean, true)
  ) on conflict (id) do nothing;
  return new;
exception when others then
  -- Le premier compte (sans site) est créé comme super admin inactif à activer manuellement
  insert into public.profiles (id, email, nom_complet, role, actif)
  values (new.id, new.email, split_part(new.email, '@', 1), 'super_admin', false)
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- Temps réel (rafraîchissement automatique des écrans)
-- ---------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['students','payments','expenses','schedules','evaluations','grades','diplomas','activity'] loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', t);
    exception when others then null;
    end;
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- Stockage des photos
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public) values ('photos', 'photos', true) on conflict (id) do nothing;
drop policy if exists "photos_read" on storage.objects;
drop policy if exists "photos_write" on storage.objects;
drop policy if exists "photos_update" on storage.objects;
create policy "photos_read" on storage.objects for select using (bucket_id = 'photos');
create policy "photos_write" on storage.objects for insert to authenticated with check (bucket_id = 'photos');
create policy "photos_update" on storage.objects for update to authenticated using (bucket_id = 'photos');

-- ---------------------------------------------------------------------
-- Durcissement : fonctions internes non appelables sans connexion
-- ---------------------------------------------------------------------
revoke execute on function public.auth_role(), public.auth_site(), public.is_super(), public.has_perm(text, text), public.can_read_site(text), public.can_write(text, text, text) from public, anon;
grant execute on function public.auth_role(), public.auth_site(), public.is_super(), public.has_perm(text, text), public.can_read_site(text), public.can_write(text, text, text) to authenticated;
revoke execute on function public.handle_new_user(), public.profiles_guard() from public, anon, authenticated;

-- =====================================================================
-- Profil (voir aussi supabase/migrations/20261201_profil.sql)
alter table public.profiles add column if not exists prenom text;
alter table public.profiles add column if not exists nom text;
alter table public.profiles add column if not exists username text;
alter table public.profiles add column if not exists adresse text;
alter table public.profiles add column if not exists avatar text;   -- 'photo' | 'av-1'…'av-16' | null (initiales)

create unique index if not exists profiles_username_key on public.profiles (lower(username)) where username is not null;
alter table public.profiles drop constraint if exists username_format;
alter table public.profiles add constraint username_format check (username is null or username ~ '^[a-z0-9._-]{3,30}$');

-- Chacun peut modifier sa propre fiche (le garde-fou bloque rôle, droits, site, statut, email)
drop policy if exists profiles_update_self on public.profiles;
create policy profiles_update_self on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create or replace function public.profiles_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or public.is_super() or current_setting('ctech.sync_email', true) = '1' then return new; end if;
  if new.id = auth.uid() then
    if new.role <> old.role or new.permissions is distinct from old.permissions or new.actif <> old.actif or new.site_id is distinct from old.site_id then
      raise exception 'Vous ne pouvez pas modifier vos propres droits.';
    end if;
    new.email := old.email;  -- l'email se change via Supabase Auth (confirmation par email)
    return new;
  end if;
  if new.role <> 'standard' or new.site_id is distinct from public.auth_site() then
    raise exception 'Modification non autorisée.';
  end if;
  new.email := old.email;
  return new;
end $$;

-- Disponibilité d'un nom d'utilisateur (tous sites confondus)
create or replace function public.username_available(u text) returns boolean
language sql stable security definer set search_path = public as $$
  select not exists (select 1 from public.profiles where lower(username) = lower(u) and id <> auth.uid())
$$;
revoke execute on function public.username_available(text) from public, anon;
grant execute on function public.username_available(text) to authenticated;

-- Synchronise l'email du profil quand l'utilisateur confirme un changement d'email
create or replace function public.sync_profile_email() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.email is distinct from old.email then
    perform set_config('ctech.sync_email', '1', true);
    update public.profiles set email = new.email, updated_at = now() where id = new.id;
  end if;
  return new;
end $$;
revoke execute on function public.sync_profile_email() from public, anon, authenticated;
drop trigger if exists on_auth_user_email_changed on auth.users;
create trigger on_auth_user_email_changed after update of email on auth.users for each row execute function public.sync_profile_email();

-- Pré-remplit prénom / nom à partir du nom complet existant
update public.profiles set
  prenom = coalesce(prenom, nullif(split_part(nom_complet, ' ', 1), '')),
  nom = coalesce(nom, nullif(substr(nom_complet, length(split_part(nom_complet, ' ', 1)) + 2), ''))
where prenom is null and nom is null;

-- =====================================================================
-- Emploi du temps C-Tech (voir aussi supabase/migrations/20261202_emploi_du_temps.sql)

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


-- =====================================================================
-- Formateurs, cours, suivi des cours, pointage (voir supabase/migrations/20261203_formateurs_pointage.sql)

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


-- =====================================================================
-- Verrou des opérations financières (6 h) et rapports (voir supabase/migrations/20261204_rapports_verrou.sql)

-- ---------------------------------------------------------------------
-- 1. Verrou : une opération financière (encaissement, décaissement, pointage)
--    ne peut plus être modifiée ni supprimée 6 heures après sa création.
--    Appliqué dans la base : aucun rôle ne peut le contourner.
-- ---------------------------------------------------------------------
create or replace function public.finance_lock() returns trigger
language plpgsql set search_path = public as $$
declare
  lbl text := case tg_table_name when 'payments' then 'Cet encaissement' when 'expenses' then 'Ce décaissement' else 'Ce pointage' end;
  o jsonb; n jsonb;
begin
  if old.created_at is null or old.created_at > now() - interval '6 hours' then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  -- Pointage : le paiement du formateur reste possible (statut, décaissement lié, date de paiement)
  if tg_table_name = 'pointages' and tg_op = 'UPDATE' then
    o := to_jsonb(old); n := to_jsonb(new);
    if (o - array['statut','expense_id','date_paiement','updated_at']) = (n - array['statut','expense_id','date_paiement','updated_at']) then
      return new;
    end if;
  end if;
  raise exception '% est verrouillé : il a été enregistré il y a plus de 6 heures (le %). Il ne peut plus être %.',
    lbl, to_char(old.created_at at time zone 'Africa/Brazzaville', 'DD/MM/YYYY à HH24:MI'),
    case when tg_op = 'DELETE' then 'supprimé' else 'modifié' end
    using errcode = 'P0001', hint = 'Enregistrez une opération de régularisation et signalez-la dans le rapport.';
end $$;

drop trigger if exists payments_lock on public.payments;
drop trigger if exists expenses_lock on public.expenses;
drop trigger if exists pointages_lock on public.pointages;
create trigger payments_lock before update or delete on public.payments for each row execute function public.finance_lock();
create trigger expenses_lock before update or delete on public.expenses for each row execute function public.finance_lock();
create trigger pointages_lock before update or delete on public.pointages for each row execute function public.finance_lock();

-- La date de création ne peut pas être falsifiée
create or replace function public.force_created_at() returns trigger
language plpgsql set search_path = public as $$
begin
  if tg_op = 'INSERT' then new.created_at := now();
  else new.created_at := old.created_at; end if;
  return new;
end $$;
drop trigger if exists payments_created_at on public.payments;
drop trigger if exists expenses_created_at on public.expenses;
drop trigger if exists pointages_created_at on public.pointages;
create trigger payments_created_at before insert or update on public.payments for each row execute function public.force_created_at();
create trigger expenses_created_at before insert or update on public.expenses for each row execute function public.force_created_at();
create trigger pointages_created_at before insert or update on public.pointages for each row execute function public.force_created_at();

-- ---------------------------------------------------------------------
-- 2. Rapports financiers
-- ---------------------------------------------------------------------
create table if not exists public.rapports (
  id text primary key default gen_random_uuid()::text,
  numero text,
  site_id text references public.sites(id),            -- null = tous les sites (super administrateur)
  type text not null check (type in ('quotidien', 'hebdomadaire', 'mensuel', 'annuel', 'personnalise')),
  date_debut date not null,
  date_fin date not null,
  titre text not null,
  solde_ouverture bigint not null default 0,
  total_encaissements bigint not null default 0,
  total_decaissements bigint not null default 0,
  solde_cloture bigint not null default 0,
  especes_theoriques bigint,
  especes_comptees bigint,
  ecart bigint,
  donnees jsonb not null default '{}'::jsonb,           -- détail figé au moment de l'enregistrement
  observations text,
  statut text not null default 'brouillon' check (statut in ('brouillon', 'valide')),
  redige_par text, redige_par_id uuid,
  valide_par text, valide_le timestamptz,
  created_at timestamptz default now(), updated_at timestamptz,
  check (date_fin >= date_debut)
);
create index if not exists rapports_site_periode_idx on public.rapports(site_id, date_debut);

alter table public.rapports enable row level security;
drop policy if exists rapports_select on public.rapports;
drop policy if exists rapports_insert on public.rapports;
drop policy if exists rapports_update on public.rapports;
drop policy if exists rapports_delete on public.rapports;
create policy rapports_select on public.rapports for select to authenticated
  using (public.is_super() or (site_id is not null and site_id = public.auth_site() and public.has_perm('rapports', 'r')));
create policy rapports_insert on public.rapports for insert to authenticated
  with check (public.is_super() or (site_id is not null and public.can_write(site_id, 'rapports', 'c')));
create policy rapports_update on public.rapports for update to authenticated
  using (public.is_super() or (site_id is not null and public.can_write(site_id, 'rapports', 'u')))
  with check (public.is_super() or (site_id is not null and public.can_write(site_id, 'rapports', 'u')));
create policy rapports_delete on public.rapports for delete to authenticated
  using (public.is_super() or (site_id is not null and public.can_write(site_id, 'rapports', 'd')));

-- Un rapport validé est figé (seul le Super Administrateur peut le rouvrir ou le supprimer)
create or replace function public.rapports_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then new.created_at := now(); return new; end if;
  if old.statut = 'valide' and not public.is_super() and auth.uid() is not null then
    raise exception 'Ce rapport est validé : il ne peut plus être modifié ni supprimé. Demandez au Super Administrateur de le rouvrir.';
  end if;
  if tg_op = 'DELETE' then return old; end if;
  new.created_at := old.created_at;
  return new;
end $$;
revoke execute on function public.rapports_guard() from public, anon, authenticated;
drop trigger if exists rapports_guard on public.rapports;
create trigger rapports_guard before insert or update or delete on public.rapports for each row execute function public.rapports_guard();

do $$ begin
  begin execute 'alter publication supabase_realtime add table public.rapports'; exception when others then null; end;
end $$;
