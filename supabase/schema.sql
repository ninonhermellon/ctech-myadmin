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

-- ===== 20261205_remboursements_fonds_dg_audit.sql =====
-- =====================================================================
--  1. Verrou 6 h : le Super Administrateur n'y est pas soumis
--  2. Remboursements d'encaissements (au plus 72 h après l'encaissement)
--  3. Fonds spécial DG : 10 % des encaissements de chaque journée
--  4. Journal d'audit (Super Administrateur uniquement)
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Verrou des opérations financières (Super Admin exempté)
-- ---------------------------------------------------------------------
create or replace function public.finance_lock() returns trigger
language plpgsql set search_path = public as $$
declare
  lbl text := case tg_table_name when 'payments' then 'Cet encaissement' when 'expenses' then 'Ce décaissement' when 'fonds_dg_transferts' then 'Ce transfert' else 'Ce pointage' end;
  o jsonb; n jsonb;
begin
  if public.is_super() or current_setting('ctech.bypass_lock', true) = '1' then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  if old.created_at is null or old.created_at > now() - interval '6 hours' then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  if tg_table_name = 'pointages' and tg_op = 'UPDATE' then
    o := to_jsonb(old); n := to_jsonb(new);
    if (o - array['statut','expense_id','date_paiement','updated_at']) = (n - array['statut','expense_id','date_paiement','updated_at']) then
      return new;
    end if;
  end if;
  raise exception '% est verrouillé : il a été enregistré il y a plus de 6 heures (le %). Il ne peut plus être %.',
    lbl, to_char(old.created_at at time zone 'Africa/Brazzaville', 'DD/MM/YYYY à HH24:MI'),
    case when tg_op = 'DELETE' then 'supprimé' else 'modifié' end
    using errcode = 'P0001', hint = 'Initiez un remboursement (encaissement, 72 h maximum) ou une opération de régularisation.';
end $$;

-- ---------------------------------------------------------------------
-- 2. Remboursements : décaissement (catégorie « remboursement ») rattaché à un encaissement
-- ---------------------------------------------------------------------
alter table public.payments add column if not exists montant_rembourse integer not null default 0;
alter table public.payments add column if not exists taux_dg numeric not null default 10;   -- % affecté au Fonds spécial DG
alter table public.expenses add column if not exists payment_id text references public.payments(id) on delete restrict;
alter table public.expenses add column if not exists motif text;
create index if not exists expenses_payment_idx on public.expenses(payment_id) where payment_id is not null;

-- Paramètres
alter table public.settings add column if not exists taux_fonds_dg numeric default 10;
alter table public.settings add column if not exists delai_remboursement_h integer default 72;
update public.settings set taux_fonds_dg = coalesce(taux_fonds_dg, 10), delai_remboursement_h = coalesce(delai_remboursement_h, 72) where id = 'institut';

-- Le taux du Fonds DG est figé sur chaque encaissement au moment de sa création
create or replace function public.payments_set_taux_dg() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.taux_dg := coalesce((select taux_fonds_dg from public.settings where id = 'institut'), 10);
  new.montant_rembourse := 0;
  return new;
end $$;
revoke execute on function public.payments_set_taux_dg() from public, anon, authenticated;
drop trigger if exists payments_taux_dg on public.payments;
create trigger payments_taux_dg before insert on public.payments for each row execute function public.payments_set_taux_dg();

-- Contrôle et effet d'un remboursement
create or replace function public.remboursement_apply() returns trigger
language plpgsql security definer set search_path = public as $$
declare p public.payments; delai int; reste int;
begin
  if tg_op = 'INSERT' and new.payment_id is not null then
    select * into p from public.payments where id = new.payment_id for update;
    if not found then raise exception 'Encaissement introuvable.'; end if;
    new.categorie := 'remboursement';
    new.site_id := p.site_id;
    delai := coalesce((select delai_remboursement_h from public.settings where id = 'institut'), 72);
    if not public.is_super() and p.created_at < now() - make_interval(hours => delai) then
      raise exception 'Remboursement impossible : l''encaissement % a été enregistré il y a plus de % heures.', p.recu_no, delai;
    end if;
    reste := p.montant - p.montant_rembourse;
    if new.montant > reste then
      raise exception 'Remboursement impossible : le montant (% FCFA) dépasse le reste remboursable de l''encaissement % (% FCFA).', new.montant, p.recu_no, reste;
    end if;
    if coalesce(trim(new.motif), '') = '' then raise exception 'Le motif du remboursement est obligatoire.'; end if;
    perform set_config('ctech.bypass_lock', '1', true);
    update public.payments set montant_rembourse = montant_rembourse + new.montant where id = p.id;
    perform set_config('ctech.bypass_lock', '0', true);
    return new;
  end if;
  if tg_op = 'DELETE' and old.payment_id is not null then
    perform set_config('ctech.bypass_lock', '1', true);
    update public.payments set montant_rembourse = greatest(0, montant_rembourse - old.montant) where id = old.payment_id;
    perform set_config('ctech.bypass_lock', '0', true);
    return old;
  end if;
  if tg_op = 'UPDATE' and (new.payment_id is distinct from old.payment_id or (old.payment_id is not null and new.montant <> old.montant)) and not public.is_super() then
    raise exception 'Un remboursement ne peut pas être modifié : supprimez-le (dans les 6 heures) puis recommencez.';
  end if;
  return coalesce(new, old);
end $$;
revoke execute on function public.remboursement_apply() from public, anon, authenticated;
drop trigger if exists expenses_remboursement on public.expenses;
create trigger expenses_remboursement before insert or update or delete on public.expenses for each row execute function public.remboursement_apply();

-- La caissière (droit « modifier les encaissements ») peut initier un remboursement
drop policy if exists expenses_insert_remboursement on public.expenses;
create policy expenses_insert_remboursement on public.expenses for insert to authenticated
  with check (payment_id is not null and public.can_write(site_id, 'encaissements', 'u'));

-- ---------------------------------------------------------------------
-- 3. Fonds spécial DG : transferts vers le compte personnel du DG
-- ---------------------------------------------------------------------
create table if not exists public.fonds_dg_transferts (
  id text primary key default gen_random_uuid()::text,
  numero text,
  site_id text not null references public.sites(id),
  date_transfert date not null default current_date,
  montant integer not null check (montant > 0),
  mode text not null default 'virement',
  reference text,
  compte_destination text,
  observation text,
  saisi_par text,
  created_at timestamptz default now(), updated_at timestamptz
);
create index if not exists fonds_dg_site_date_idx on public.fonds_dg_transferts(site_id, date_transfert);
alter table public.fonds_dg_transferts enable row level security;
drop policy if exists fonds_dg_select on public.fonds_dg_transferts;
drop policy if exists fonds_dg_insert on public.fonds_dg_transferts;
drop policy if exists fonds_dg_update on public.fonds_dg_transferts;
drop policy if exists fonds_dg_delete on public.fonds_dg_transferts;
create policy fonds_dg_select on public.fonds_dg_transferts for select to authenticated using (public.can_read_site(site_id) and (public.is_super() or public.has_perm('fonds_dg', 'r')));
create policy fonds_dg_insert on public.fonds_dg_transferts for insert to authenticated with check (public.can_write(site_id, 'fonds_dg', 'c'));
create policy fonds_dg_update on public.fonds_dg_transferts for update to authenticated using (public.can_write(site_id, 'fonds_dg', 'u')) with check (public.can_write(site_id, 'fonds_dg', 'u'));
create policy fonds_dg_delete on public.fonds_dg_transferts for delete to authenticated using (public.can_write(site_id, 'fonds_dg', 'd'));
drop trigger if exists fonds_dg_lock on public.fonds_dg_transferts;
drop trigger if exists fonds_dg_created_at on public.fonds_dg_transferts;
create trigger fonds_dg_lock before update or delete on public.fonds_dg_transferts for each row execute function public.finance_lock();
create trigger fonds_dg_created_at before insert or update on public.fonds_dg_transferts for each row execute function public.force_created_at();

-- ---------------------------------------------------------------------
-- 4. Journal d'audit : alimenté par la base, lisible par le Super Administrateur seulement
-- ---------------------------------------------------------------------
create table if not exists public.audit_log (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  table_name text not null,
  operation text not null check (operation in ('INSERT', 'UPDATE', 'DELETE', 'LOGIN')),
  row_id text,
  site_id text,
  actor_id uuid,
  actor_name text, actor_role text, actor_fonction text,
  old_data jsonb, new_data jsonb,
  user_agent text, ip text
);
create index if not exists audit_created_idx on public.audit_log(created_at desc);
create index if not exists audit_actor_idx on public.audit_log(actor_id, created_at desc);
create index if not exists audit_table_idx on public.audit_log(table_name, created_at desc);
alter table public.audit_log enable row level security;
drop policy if exists audit_select on public.audit_log;
create policy audit_select on public.audit_log for select to authenticated using (public.is_super());
-- aucune politique d'écriture : seuls les déclencheurs (et la fonction de connexion) écrivent

create or replace function public.audit_trigger() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  o jsonb := case when tg_op in ('UPDATE', 'DELETE') then to_jsonb(old) end;
  n jsonb := case when tg_op in ('INSERT', 'UPDATE') then to_jsonb(new) end;
  pr public.profiles; hdr json;
begin
  if tg_op = 'UPDATE' and (o - array['updated_at']) = (n - array['updated_at']) then return new; end if;
  -- ne jamais conserver de données sensibles
  o := o - array['password']; n := n - array['password'];
  select * into pr from public.profiles where id = auth.uid();
  begin hdr := current_setting('request.headers', true)::json; exception when others then hdr := null; end;
  insert into public.audit_log (table_name, operation, row_id, site_id, actor_id, actor_name, actor_role, actor_fonction, old_data, new_data, user_agent, ip)
  values (tg_table_name, tg_op, coalesce(n ->> 'id', o ->> 'id'), coalesce(n ->> 'site_id', o ->> 'site_id'),
          auth.uid(), coalesce(pr.nom_complet, case when auth.uid() is null then 'Système' end), pr.role, pr.fonction, o, n,
          left(hdr ->> 'user-agent', 300), split_part(coalesce(hdr ->> 'x-forwarded-for', hdr ->> 'x-real-ip', ''), ',', 1));
  return coalesce(new, old);
end $$;
revoke execute on function public.audit_trigger() from public, anon, authenticated;

do $$
declare t text;
begin
  foreach t in array array['payments', 'expenses', 'fonds_dg_transferts', 'students', 'profiles', 'sessions', 'sites', 'settings',
    'secteurs', 'filieres', 'schedules', 'evaluations', 'grades', 'diplomas', 'formateurs', 'cours', 'emargements', 'pointages',
    'rapports', 'jours_feries'] loop
    execute format('drop trigger if exists zz_audit on public.%I', t);
    execute format('create trigger zz_audit after insert or update or delete on public.%I for each row execute function public.audit_trigger()', t);
  end loop;
end $$;

-- Journalisation des connexions (appelée par l'application après authentification)
create or replace function public.audit_login() returns void
language plpgsql security definer set search_path = public as $$
declare pr public.profiles; hdr json;
begin
  select * into pr from public.profiles where id = auth.uid();
  if not found then return; end if;
  begin hdr := current_setting('request.headers', true)::json; exception when others then hdr := null; end;
  insert into public.audit_log (table_name, operation, row_id, site_id, actor_id, actor_name, actor_role, actor_fonction, user_agent, ip)
  values ('auth', 'LOGIN', pr.id::text, pr.site_id, pr.id, pr.nom_complet, pr.role, pr.fonction,
          left(hdr ->> 'user-agent', 300), split_part(coalesce(hdr ->> 'x-forwarded-for', hdr ->> 'x-real-ip', ''), ',', 1));
end $$;
revoke execute on function public.audit_login() from public, anon;
grant execute on function public.audit_login() to authenticated;

do $$ begin
  begin execute 'alter publication supabase_realtime add table public.fonds_dg_transferts'; exception when others then null; end;
end $$;

-- Compte personnel du DG (destination des transferts du Fonds spécial)
alter table public.settings add column if not exists compte_dg text;

-- ===== 20261206_notifications_alertes_pilotage.sql =====
-- =====================================================================
-- C-Tech MyAdmin — v1.8
-- Dossier d'inscription & polo · Centre de notifications · Centre d'alertes (réunions)
-- Clôture de caisse · Validation des décaissements · Budgets · Relances
-- Reçus vérifiables (QR) · Rapprochement Mobile Money · Espace étudiant
-- Présence par QR code · Sauvegardes automatiques
-- =====================================================================

-- ---------------------------------------------------------------------
-- 0. Colonnes et paramètres
-- ---------------------------------------------------------------------
alter table public.students add column if not exists dossier jsonb not null default '{}'::jsonb;
alter table public.students add column if not exists code_acces text;
alter table public.students alter column code_acces set default lpad((floor(random() * 1000000))::int::text, 6, '0');

alter table public.payments drop constraint if exists payments_type_check;
alter table public.payments add constraint payments_type_check check (type = any (array['inscription','mensualite','examen','diplome','tenue','polo','autre']));

alter table public.settings add column if not exists frais_polo integer default 5000;
alter table public.settings add column if not exists seuil_validation integer default 100000;   -- décaissement soumis au DG au-delà (0 = désactivé)
alter table public.settings add column if not exists seuil_alerte integer default 50000;        -- notification au DG au-delà
alter table public.settings add column if not exists telephone_dg text;
alter table public.settings add column if not exists email_dg text;
alter table public.settings add column if not exists heure_cloture text default '18:00';

-- Montant lisible : 10000 → « 10 000 »
create or replace function public.fcfa(n numeric) returns text language sql immutable as $$
  select replace(to_char(coalesce(n, 0), 'FM999,999,999,990'), ',', ' ')
$$;

-- ---------------------------------------------------------------------
-- 1. Centre de notifications
-- ---------------------------------------------------------------------
create table if not exists public.notifications (
  id text primary key default gen_random_uuid()::text,
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null default 'info',          -- info, finance, alerte, validation, cloture, budget, systeme, reunion
  niveau text not null default 'info',        -- info, succes, attention, urgent
  titre text not null,
  message text,
  lien text,
  site_id text,
  data jsonb,
  lu_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);
create index if not exists notifications_user_idx on public.notifications(user_id, created_at desc);
alter table public.notifications enable row level security;
drop policy if exists notif_select on public.notifications;
drop policy if exists notif_update on public.notifications;
drop policy if exists notif_delete on public.notifications;
create policy notif_select on public.notifications for select to authenticated using (user_id = auth.uid());
create policy notif_update on public.notifications for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy notif_delete on public.notifications for delete to authenticated using (user_id = auth.uid());

-- Destinataires : 'supers', 'site_admins' (admins du site + supers), 'site' (tout le site + supers), 'all', ou un uuid
create or replace function public.notify(p_cible text, p_site text, p_type text, p_niveau text, p_titre text, p_message text, p_lien text default null, p_data jsonb default null)
returns integer language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  insert into public.notifications(user_id, type, niveau, titre, message, lien, site_id, data)
  select p.id, p_type, p_niveau, p_titre, p_message, p_lien, p_site, p_data
  from public.profiles p
  where p.actif and (
    (p_cible = 'all') or
    (p_cible = 'supers' and p.role = 'super_admin') or
    (p_cible = 'site_admins' and (p.role = 'super_admin' or (p.role = 'admin' and p.site_id = p_site))) or
    (p_cible = 'site' and (p.role = 'super_admin' or p.site_id = p_site)) or
    (p_cible ~ '^[0-9a-f-]{36}$' and p.id::text = p_cible)
  );
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.notify(text, text, text, text, text, text, text, jsonb) from public, anon, authenticated;

-- Envoi manuel (Super Administrateur, ou administrateur pour son site)
create or replace function public.envoyer_notification(p_cible text, p_site text, p_titre text, p_message text, p_niveau text default 'info')
returns integer language plpgsql security definer set search_path = public as $$
begin
  if not public.is_super() then
    if public.auth_role() <> 'admin' or p_cible not in ('site', 'site_admins') or p_site is distinct from public.auth_site() then
      raise exception 'Envoi non autorisé.';
    end if;
  end if;
  return public.notify(p_cible, p_site, 'info', coalesce(p_niveau, 'info'), p_titre, p_message, null,
    jsonb_build_object('par', (select nom_complet from public.profiles where id = auth.uid())));
end $$;
grant execute on function public.envoyer_notification(text, text, text, text, text) to authenticated;

-- ---------------------------------------------------------------------
-- 2. Centre d'alertes (réunions)
-- ---------------------------------------------------------------------
create table if not exists public.alertes (
  id text primary key default gen_random_uuid()::text,
  type text not null default 'reunion',       -- reunion, info, urgent
  titre text not null,
  message text,
  date_reunion timestamptz not null,
  lieu text,
  lien_visio text,
  site_ids text[],                            -- null = tous les sites
  annulee boolean not null default false,
  created_by uuid default auth.uid(),
  created_by_nom text,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);
create table if not exists public.alertes_vues (
  alerte_id text not null references public.alertes(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade default auth.uid(),
  vues integer not null default 1,
  premiere_vue timestamptz not null default now(),
  derniere_vue timestamptz not null default now(),
  confirme boolean not null default false,
  primary key (alerte_id, user_id)
);
alter table public.alertes enable row level security;
alter table public.alertes_vues enable row level security;
drop policy if exists alertes_select on public.alertes;
drop policy if exists alertes_write on public.alertes;
create policy alertes_select on public.alertes for select to authenticated
  using (public.is_super() or site_ids is null or public.auth_site() = any(site_ids));
create policy alertes_write on public.alertes for all to authenticated
  using (public.is_super() or (public.auth_role() = 'admin' and site_ids = array[public.auth_site()]))
  with check (public.is_super() or (public.auth_role() = 'admin' and site_ids = array[public.auth_site()]));
drop policy if exists alertes_vues_select on public.alertes_vues;
drop policy if exists alertes_vues_write on public.alertes_vues;
drop policy if exists alertes_vues_update on public.alertes_vues;
create policy alertes_vues_select on public.alertes_vues for select to authenticated
  using (user_id = auth.uid() or public.is_super() or exists (select 1 from public.alertes a where a.id = alerte_id and a.created_by = auth.uid()));
create policy alertes_vues_write on public.alertes_vues for insert to authenticated with check (user_id = auth.uid());
create policy alertes_vues_update on public.alertes_vues for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create or replace function public.alertes_notify() returns trigger language plpgsql security definer set search_path = public as $$
declare quand text := to_char(new.date_reunion at time zone 'Africa/Brazzaville', 'DD/MM/YYYY à HH24"h"MI');
begin
  new.created_by_nom := coalesce(new.created_by_nom, (select nom_complet from public.profiles where id = auth.uid()));
  if tg_op = 'INSERT' then
    perform public.notify(p.id::text, null, 'reunion', case when new.type = 'urgent' then 'urgent' else 'attention' end,
      case new.type when 'reunion' then 'Réunion : ' else 'Alerte : ' end || new.titre,
      coalesce(new.message, '') || ' — ' || quand || coalesce(' · ' || new.lieu, ''), '#/alertes', jsonb_build_object('alerte_id', new.id))
    from public.profiles p where p.actif and (new.site_ids is null or p.role = 'super_admin' or p.site_id = any(new.site_ids));
  elsif new.annulee and not old.annulee then
    perform public.notify(p.id::text, null, 'reunion', 'attention', 'Annulée : ' || new.titre, 'La réunion prévue le ' || quand || ' est annulée.', '#/alertes', jsonb_build_object('alerte_id', new.id))
    from public.profiles p where p.actif and (new.site_ids is null or p.role = 'super_admin' or p.site_id = any(new.site_ids));
  elsif new.date_reunion <> old.date_reunion then
    perform public.notify(p.id::text, null, 'reunion', 'attention', 'Reportée : ' || new.titre, 'Nouvelle date : ' || quand || coalesce(' · ' || new.lieu, ''), '#/alertes', jsonb_build_object('alerte_id', new.id))
    from public.profiles p where p.actif and (new.site_ids is null or p.role = 'super_admin' or p.site_id = any(new.site_ids));
  end if;
  return new;
end $$;
drop trigger if exists alertes_notify_ins on public.alertes;
drop trigger if exists alertes_notify_upd on public.alertes;
create trigger alertes_notify_ins before insert on public.alertes for each row execute function public.alertes_notify();
create trigger alertes_notify_upd before update on public.alertes for each row execute function public.alertes_notify();

-- Accusé de lecture d'une alerte (pop-up affiché / confirmé)
create or replace function public.alerte_vue(p_id text, p_confirme boolean default false) returns void
language sql security definer set search_path = public as $$
  insert into public.alertes_vues(alerte_id, user_id, confirme) values (p_id, auth.uid(), p_confirme)
  on conflict (alerte_id, user_id) do update set vues = alertes_vues.vues + 1, derniere_vue = now(), confirme = alertes_vues.confirme or excluded.confirme;
$$;
grant execute on function public.alerte_vue(text, boolean) to authenticated;

-- ---------------------------------------------------------------------
-- 3. Clôture de caisse journalière
-- ---------------------------------------------------------------------
create table if not exists public.clotures (
  id text primary key default gen_random_uuid()::text,
  site_id text not null references public.sites(id),
  date date not null,
  encaissements integer not null default 0,
  decaissements integer not null default 0,
  part_dg integer not null default 0,
  especes_attendues integer not null default 0,
  especes_comptees integer not null default 0,
  ecart integer not null default 0,
  billetage jsonb,
  observation text,
  statut text not null default 'soumise' check (statut in ('soumise', 'validee', 'rejetee')),
  saisi_par text,
  valide_par text,
  valide_at timestamptz,
  motif_rejet text,
  created_at timestamptz not null default now(),
  updated_at timestamptz,
  unique (site_id, date)
);
alter table public.clotures enable row level security;
drop policy if exists clotures_select on public.clotures;
drop policy if exists clotures_insert on public.clotures;
drop policy if exists clotures_update on public.clotures;
drop policy if exists clotures_delete on public.clotures;
create policy clotures_select on public.clotures for select to authenticated using (public.can_read_site(site_id) and (public.is_super() or public.has_perm('clotures', 'r')));
create policy clotures_insert on public.clotures for insert to authenticated with check (public.can_write(site_id, 'clotures', 'c'));
create policy clotures_update on public.clotures for update to authenticated using (public.can_write(site_id, 'clotures', 'u') or public.can_write(site_id, 'clotures', 'c')) with check (public.can_read_site(site_id));
create policy clotures_delete on public.clotures for delete to authenticated using (public.is_super());

create or replace function public.clotures_guard() returns trigger language plpgsql security definer set search_path = public as $$
declare who text := (select coalesce(fonction || ' ', '') || nom_complet from public.profiles where id = auth.uid());
begin
  new.ecart := new.especes_comptees - new.especes_attendues;
  if tg_op = 'INSERT' then
    new.statut := 'soumise'; new.saisi_par := coalesce(new.saisi_par, who);
    perform public.notify('site_admins', new.site_id, 'cloture', case when new.ecart <> 0 then 'urgent' else 'info' end,
      'Clôture de caisse du ' || to_char(new.date, 'DD/MM/YYYY') || ' à valider',
      coalesce(who, '') || ' a clôturé la caisse de ' || (select nom from public.sites where id = new.site_id) ||
      ' : ' || public.fcfa(new.especes_comptees) || ' FCFA comptés' || case when new.ecart <> 0 then ', écart de ' || public.fcfa(new.ecart) || ' FCFA' else ', sans écart' end || '.',
      '#/finances/clotures', jsonb_build_object('cloture_id', new.id));
    return new;
  end if;
  if old.statut = 'validee' and not public.is_super() then
    raise exception 'Cette clôture est validée : seule la Direction Générale peut la modifier.';
  end if;
  if new.statut is distinct from old.statut and new.statut in ('validee', 'rejetee') then
    if not (public.is_super() or public.auth_role() = 'admin') then
      raise exception 'Seul le chef de centre ou la Direction Générale peut valider une clôture.';
    end if;
    new.valide_par := who; new.valide_at := now();
    perform public.notify('site', new.site_id, 'cloture', case when new.statut = 'validee' then 'succes' else 'attention' end,
      'Clôture du ' || to_char(new.date, 'DD/MM/YYYY') || case when new.statut = 'validee' then ' validée' else ' rejetée' end,
      coalesce(who, '') || case when new.statut = 'validee' then ' a validé la clôture.' else ' a rejeté la clôture' || coalesce(' : ' || new.motif_rejet, '.') end,
      '#/finances/clotures', jsonb_build_object('cloture_id', new.id));
  end if;
  return new;
end $$;
drop trigger if exists clotures_guard on public.clotures;
create trigger clotures_guard before insert or update on public.clotures for each row execute function public.clotures_guard();

-- Une journée clôturée et validée n'accepte plus d'opération (sauf Super Administrateur)
create or replace function public.caisse_cloturee() returns trigger language plpgsql security definer set search_path = public as $$
declare r jsonb := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end; d date;
begin
  if public.is_super() or current_setting('ctech.bypass_lock', true) = '1' then
    if tg_op = 'DELETE' then return old; end if; return new;
  end if;
  -- le cumul des remboursements d'un reçu peut évoluer après la clôture du jour de l'encaissement
  if tg_op = 'UPDATE' and (to_jsonb(new) - 'montant_rembourse' - 'updated_at') = (to_jsonb(old) - 'montant_rembourse' - 'updated_at') then return new; end if;
  d := coalesce(r ->> 'date_paiement', r ->> 'date_depense')::date;
  if exists (select 1 from public.clotures c where c.site_id = r ->> 'site_id' and c.date = d and c.statut = 'validee') then
    raise exception 'La caisse du % est clôturée et validée : aucune opération ne peut plus y être enregistrée.', to_char(d, 'DD/MM/YYYY');
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $$;
drop trigger if exists payments_cloture on public.payments;
drop trigger if exists expenses_cloture on public.expenses;
create trigger payments_cloture before insert or update or delete on public.payments for each row execute function public.caisse_cloturee();
create trigger expenses_cloture before insert or update or delete on public.expenses for each row execute function public.caisse_cloturee();

-- ---------------------------------------------------------------------
-- 4. Validation des décaissements par seuil
-- ---------------------------------------------------------------------
create table if not exists public.demandes_decaissement (
  id text primary key default gen_random_uuid()::text,
  numero text,
  site_id text not null references public.sites(id),
  categorie text not null,
  libelle text not null,
  montant integer not null check (montant > 0),
  beneficiaire text,
  mode text default 'especes',
  motif text,
  justificatif text,
  statut text not null default 'en_attente' check (statut in ('en_attente', 'approuvee', 'rejetee', 'annulee')),
  demande_par uuid default auth.uid(),
  demande_par_nom text,
  decide_par_nom text,
  decide_at timestamptz,
  decision_motif text,
  expense_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);
alter table public.demandes_decaissement enable row level security;
drop policy if exists dd_select on public.demandes_decaissement;
drop policy if exists dd_insert on public.demandes_decaissement;
drop policy if exists dd_update on public.demandes_decaissement;
create policy dd_select on public.demandes_decaissement for select to authenticated using (public.can_read_site(site_id) and (public.is_super() or public.has_perm('decaissements', 'r')));
create policy dd_insert on public.demandes_decaissement for insert to authenticated with check (public.can_write(site_id, 'decaissements', 'c'));
create policy dd_update on public.demandes_decaissement for update to authenticated using (public.is_super() or (demande_par = auth.uid() and statut = 'en_attente')) with check (public.can_read_site(site_id));

create or replace function public.demandes_guard() returns trigger language plpgsql security definer set search_path = public as $$
declare who text := (select coalesce(fonction || ' ', '') || nom_complet from public.profiles where id = auth.uid());
begin
  if tg_op = 'INSERT' then
    new.statut := 'en_attente'; new.demande_par := auth.uid(); new.demande_par_nom := coalesce(new.demande_par_nom, who);
    perform public.notify('supers', new.site_id, 'validation', 'urgent', 'Décaissement à valider : ' || public.fcfa(new.montant) || ' FCFA',
      coalesce(who, '') || ' demande ' || public.fcfa(new.montant) || ' FCFA pour « ' || new.libelle || ' » sur ' || (select nom from public.sites where id = new.site_id) ||
      coalesce('. Bénéficiaire : ' || new.beneficiaire, '') || coalesce('. Motif : ' || new.motif, '') || '.', '#/finances/decaissements?onglet=validation', jsonb_build_object('demande_id', new.id));
    return new;
  end if;
  if not public.is_super() then
    if old.statut <> 'en_attente' or new.statut not in ('en_attente', 'annulee') then raise exception 'Seule la Direction Générale peut statuer sur une demande.'; end if;
    return new;
  end if;
  if new.statut is distinct from old.statut and new.statut in ('approuvee', 'rejetee') then
    new.decide_par_nom := who; new.decide_at := now();
    if old.demande_par is not null then
      perform public.notify(old.demande_par::text, new.site_id, 'validation', case when new.statut = 'approuvee' then 'succes' else 'attention' end,
        'Demande ' || coalesce(new.numero, '') || case when new.statut = 'approuvee' then ' approuvée' else ' rejetée' end,
        '« ' || new.libelle || ' » — ' || public.fcfa(new.montant) || ' FCFA' || coalesce(' : ' || new.decision_motif, '') || '.', '#/finances/decaissements?onglet=validation', jsonb_build_object('demande_id', new.id));
    end if;
  end if;
  return new;
end $$;
drop trigger if exists demandes_guard on public.demandes_decaissement;
create trigger demandes_guard before insert or update on public.demandes_decaissement for each row execute function public.demandes_guard();

-- Au-delà du seuil, un décaissement direct est refusé hors Direction Générale
create or replace function public.expenses_seuil() returns trigger language plpgsql security definer set search_path = public as $$
declare seuil integer; alerte integer;
begin
  select coalesce(seuil_validation, 0), coalesce(seuil_alerte, 0) into seuil, alerte from public.settings where id = 'institut';
  if not public.is_super() and coalesce(current_setting('ctech.bypass_lock', true), '') <> '1'
     and seuil > 0 and new.montant > seuil and new.payment_id is null and new.categorie <> 'salaires' then
    raise exception 'Décaissement de % FCFA supérieur au seuil de % FCFA : soumettez une demande de validation à la Direction Générale.', public.fcfa(new.montant), public.fcfa(seuil);
  end if;
  return new;
end $$;
drop trigger if exists expenses_seuil on public.expenses;
create trigger expenses_seuil before insert on public.expenses for each row execute function public.expenses_seuil();

-- Notifications automatiques après un décaissement (remboursement, gros montant, budget dépassé)
create or replace function public.expenses_after() returns trigger language plpgsql security definer set search_path = public as $$
declare alerte integer; who text := (select coalesce(fonction || ' ', '') || nom_complet from public.profiles where id = auth.uid());
  site_nom text := (select nom from public.sites where id = new.site_id); b integer; total integer; v_mois text := to_char(new.date_depense, 'YYYY-MM');
begin
  select coalesce(seuil_alerte, 0) into alerte from public.settings where id = 'institut';
  if new.payment_id is not null then
    perform public.notify('site_admins', new.site_id, 'finance', 'attention', 'Remboursement de ' || public.fcfa(new.montant) || ' FCFA',
      coalesce(who, '') || ' a remboursé ' || public.fcfa(new.montant) || ' FCFA (' || new.libelle || ') sur ' || site_nom || coalesce('. Motif : ' || new.motif, '') || '.', '#/finances/decaissements', null);
  elsif alerte > 0 and new.montant >= alerte and not public.is_super() then
    perform public.notify('supers', new.site_id, 'finance', 'attention', 'Décaissement important : ' || public.fcfa(new.montant) || ' FCFA',
      coalesce(who, '') || ' a décaissé ' || public.fcfa(new.montant) || ' FCFA pour « ' || new.libelle || ' » sur ' || site_nom || coalesce('. Bénéficiaire : ' || new.beneficiaire, '') || '.', '#/finances/decaissements', null);
  end if;
  select bu.montant into b from public.budgets bu where bu.site_id = new.site_id and bu.mois = v_mois and bu.categorie = new.categorie;
  if b is not null then
    select coalesce(sum(e.montant), 0) into total from public.expenses e where e.site_id = new.site_id and e.categorie = new.categorie and to_char(e.date_depense, 'YYYY-MM') = v_mois;
    if total > b and total - new.montant <= b then
      perform public.notify('site_admins', new.site_id, 'budget', 'urgent', 'Budget dépassé : ' || new.categorie,
        'Le budget de ' || public.fcfa(b) || ' FCFA de ' || site_nom || ' pour ' || v_mois || ' est dépassé (' || public.fcfa(total) || ' FCFA dépensés).', '#/finances/budgets', null);
    elsif total > b * 0.8 and total - new.montant <= b * 0.8 then
      perform public.notify('site_admins', new.site_id, 'budget', 'attention', 'Budget consommé à 80 % : ' || new.categorie,
        site_nom || ' a dépensé ' || public.fcfa(total) || ' FCFA sur ' || public.fcfa(b) || ' FCFA prévus pour ' || v_mois || '.', '#/finances/budgets', null);
    end if;
  end if;
  return new;
end $$;

-- ---------------------------------------------------------------------
-- 5. Budgets mensuels par site et par catégorie
-- ---------------------------------------------------------------------
create table if not exists public.budgets (
  id text primary key default gen_random_uuid()::text,
  site_id text not null references public.sites(id),
  mois text not null check (mois ~ '^\d{4}-\d{2}$'),
  categorie text not null,
  montant integer not null check (montant >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz,
  unique (site_id, mois, categorie)
);
alter table public.budgets enable row level security;
drop policy if exists budgets_select on public.budgets;
drop policy if exists budgets_write on public.budgets;
create policy budgets_select on public.budgets for select to authenticated using (public.can_read_site(site_id));
create policy budgets_write on public.budgets for all to authenticated
  using (public.is_super() or (public.auth_role() = 'admin' and site_id = public.auth_site()))
  with check (public.is_super() or (public.auth_role() = 'admin' and site_id = public.auth_site()));

drop trigger if exists expenses_after on public.expenses;
create trigger expenses_after after insert on public.expenses for each row execute function public.expenses_after();

-- ---------------------------------------------------------------------
-- 6. Relances des impayés
-- ---------------------------------------------------------------------
create table if not exists public.relances (
  id text primary key default gen_random_uuid()::text,
  site_id text not null references public.sites(id),
  student_id text not null references public.students(id) on delete cascade,
  canal text not null default 'whatsapp',     -- whatsapp, sms, appel, courrier
  montant_du integer,
  message text,
  par text,
  created_at timestamptz not null default now()
);
create index if not exists relances_student_idx on public.relances(student_id, created_at desc);
alter table public.relances enable row level security;
drop policy if exists relances_select on public.relances;
drop policy if exists relances_insert on public.relances;
drop policy if exists relances_delete on public.relances;
create policy relances_select on public.relances for select to authenticated using (public.can_read_site(site_id) and (public.is_super() or public.has_perm('encaissements', 'r')));
create policy relances_insert on public.relances for insert to authenticated with check (public.can_write(site_id, 'encaissements', 'r') or public.can_write(site_id, 'encaissements', 'c'));
create policy relances_delete on public.relances for delete to authenticated using (public.is_super());

-- ---------------------------------------------------------------------
-- 7. Rapprochement Mobile Money (relevés MTN / Airtel importés)
-- ---------------------------------------------------------------------
create table if not exists public.rapprochements (
  id text primary key default gen_random_uuid()::text,
  site_id text not null references public.sites(id),
  operateur text not null,                    -- mtn_momo, airtel_money
  transaction_id text not null,
  date_operation date,
  montant integer not null,
  telephone text,
  nom text,
  payment_id text references public.payments(id) on delete set null,
  statut text not null default 'non_trouve' check (statut in ('rapproche', 'ecart', 'non_trouve', 'ignore')),
  note text,
  import_par text,
  created_at timestamptz not null default now(),
  updated_at timestamptz,
  unique (operateur, transaction_id)
);
alter table public.rapprochements enable row level security;
drop policy if exists rappro_select on public.rapprochements;
drop policy if exists rappro_write on public.rapprochements;
create policy rappro_select on public.rapprochements for select to authenticated using (public.can_read_site(site_id) and (public.is_super() or public.has_perm('encaissements', 'r')));
create policy rappro_write on public.rapprochements for all to authenticated using (public.can_write(site_id, 'encaissements', 'c')) with check (public.can_write(site_id, 'encaissements', 'c'));

-- ---------------------------------------------------------------------
-- 8. Reçu vérifiable par QR code (accès public, données minimales)
-- ---------------------------------------------------------------------
create or replace function public.verifier_recu(p_recu text, p_code text) returns jsonb
language sql stable security definer set search_path = public as $$
  select case when p.id is null then jsonb_build_object('valide', false) else jsonb_build_object(
    'valide', true, 'recu_no', p.recu_no, 'date', p.date_paiement, 'montant', p.montant, 'montant_rembourse', coalesce(p.montant_rembourse, 0),
    'type', p.type, 'mois_index', p.mois_index, 'mode', p.mode, 'site', s.nom, 'ville', s.ville,
    'etudiant', case when st.id is null then p.payeur else st.prenom || ' ' || left(st.nom, 1) || '.' end, 'matricule', st.matricule) end
  from (select 1) x
  left join public.payments p on p.recu_no = upper(trim(p_recu)) and upper(left(replace(p.id, '-', ''), 8)) = upper(trim(p_code))
  left join public.sites s on s.id = p.site_id
  left join public.students st on st.id = p.student_id;
$$;
grant execute on function public.verifier_recu(text, text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- 9. Espace étudiant (matricule + code d'accès, sans compte)
-- ---------------------------------------------------------------------
create table if not exists public.portail_tentatives (
  id bigserial primary key,
  matricule text,
  succes boolean,
  created_at timestamptz not null default now()
);
alter table public.portail_tentatives enable row level security;
drop policy if exists portail_tentatives_select on public.portail_tentatives;
create policy portail_tentatives_select on public.portail_tentatives for select to authenticated using (public.is_super());

create or replace function public.portail_etudiant(p_matricule text, p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare st public.students; echecs integer; res jsonb;
begin
  select count(*) into echecs from public.portail_tentatives where matricule = upper(trim(p_matricule)) and not succes and created_at > now() - interval '1 hour';
  if echecs >= 8 then raise exception 'Trop de tentatives : réessayez dans une heure.'; end if;
  select * into st from public.students where matricule = upper(trim(p_matricule)) and code_acces = trim(p_code);
  insert into public.portail_tentatives(matricule, succes) values (upper(trim(p_matricule)), st.id is not null);
  if st.id is null then raise exception 'Matricule ou code d''accès incorrect.'; end if;
  select jsonb_build_object(
    'student', to_jsonb(st) - 'code_acces' - 'dossier',
    'filiere', (select to_jsonb(f) from public.filieres f where f.id = st.filiere_id),
    'secteur', (select to_jsonb(se) from public.secteurs se join public.filieres f on f.secteur_id = se.id where f.id = st.filiere_id),
    'session', (select to_jsonb(s) from public.sessions s where s.id = st.session_id),
    'site', (select to_jsonb(s) from public.sites s where s.id = st.site_id),
    'sites', (select jsonb_agg(to_jsonb(s)) from public.sites s where s.actif),
    'settings', (select to_jsonb(x) - 'compte_dg' - 'telephone_dg' - 'email_dg' - 'seuil_validation' - 'seuil_alerte' from public.settings x where x.id = 'institut'),
    'payments', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'recu_no', p.recu_no, 'type', p.type, 'mois_index', p.mois_index, 'montant', p.montant,
        'montant_rembourse', coalesce(p.montant_rembourse, 0), 'mode', p.mode, 'date_paiement', p.date_paiement, 'student_id', p.student_id, 'site_id', p.site_id) order by p.date_paiement desc)
      from public.payments p where p.student_id = st.id), '[]'::jsonb),
    'grades', coalesce((select jsonb_agg(jsonb_build_object('note', g.note, 'appreciation', g.appreciation, 'evaluation', to_jsonb(e)) order by e.date)
      from public.grades g join public.evaluations e on e.id = g.evaluation_id where g.student_id = st.id), '[]'::jsonb),
    'evaluations', coalesce((select jsonb_agg(to_jsonb(e) order by e.date) from public.evaluations e
      where e.filiere_id = st.filiere_id and e.site_id = st.site_id and e.session_id = st.session_id and e.date >= current_date), '[]'::jsonb),
    'schedules', coalesce((select jsonb_agg(jsonb_build_object('date', sc.date, 'heure_debut', sc.heure_debut, 'heure_fin', sc.heure_fin, 'module', sc.module, 'formateur', sc.formateur, 'salle', sc.salle) order by sc.date, sc.heure_debut)
      from public.schedules sc where sc.site_id = st.site_id and (sc.filiere_id = st.filiere_id or st.filiere_id = any(sc.filiere_ids))
        and sc.date between current_date - 1 and current_date + 21), '[]'::jsonb),
    'presences', coalesce((select jsonb_agg(jsonb_build_object('date', pr.date, 'module', ps.module) order by pr.date desc)
      from public.presences pr join public.presence_sessions ps on ps.id = pr.presence_session_id where pr.student_id = st.id), '[]'::jsonb),
    'diplome', (select to_jsonb(d) from public.diplomas d where d.student_id = st.id limit 1)
  ) into res;
  return res;
end $$;

-- ---------------------------------------------------------------------
-- 10. Présence des étudiants par QR code
-- ---------------------------------------------------------------------
create table if not exists public.presence_sessions (
  id text primary key default replace(gen_random_uuid()::text, '-', ''),
  site_id text not null references public.sites(id),
  schedule_id text,
  date date not null default current_date,
  module text,
  filiere_ids text[] not null,
  ouverte_par text,
  expire_at timestamptz not null default now() + interval '3 hours',
  created_at timestamptz not null default now(),
  updated_at timestamptz
);
create table if not exists public.presences (
  id text primary key default gen_random_uuid()::text,
  presence_session_id text not null references public.presence_sessions(id) on delete cascade,
  student_id text not null references public.students(id) on delete cascade,
  site_id text not null,
  date date not null,
  mode text not null default 'qr',
  created_at timestamptz not null default now(),
  unique (presence_session_id, student_id)
);
alter table public.presence_sessions enable row level security;
alter table public.presences enable row level security;
drop policy if exists ps_select on public.presence_sessions;
drop policy if exists ps_write on public.presence_sessions;
drop policy if exists pr_select on public.presences;
drop policy if exists pr_write on public.presences;
create policy ps_select on public.presence_sessions for select to authenticated using (public.can_read_site(site_id));
create policy ps_write on public.presence_sessions for all to authenticated using (public.can_write(site_id, 'emargement', 'c')) with check (public.can_write(site_id, 'emargement', 'c'));
create policy pr_select on public.presences for select to authenticated using (public.can_read_site(site_id));
create policy pr_write on public.presences for all to authenticated using (public.can_write(site_id, 'emargement', 'c')) with check (public.can_write(site_id, 'emargement', 'c'));

create or replace function public.presence_info(p_token text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('module', ps.module, 'date', ps.date, 'site', s.nom, 'ouverte', ps.expire_at > now(), 'expire_at', ps.expire_at,
    'filieres', (select jsonb_agg(f.nom) from public.filieres f where f.id = any(ps.filiere_ids)))
  from public.presence_sessions ps join public.sites s on s.id = ps.site_id where ps.id = p_token;
$$;
grant execute on function public.presence_info(text) to anon, authenticated;

create or replace function public.marquer_presence(p_token text, p_matricule text, p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare ps public.presence_sessions; st public.students; echecs integer;
begin
  select * into ps from public.presence_sessions where id = p_token;
  if ps.id is null then raise exception 'QR code inconnu.'; end if;
  if ps.expire_at < now() then raise exception 'La prise de présence de cette séance est fermée.'; end if;
  select count(*) into echecs from public.portail_tentatives where matricule = upper(trim(p_matricule)) and not succes and created_at > now() - interval '1 hour';
  if echecs >= 8 then raise exception 'Trop de tentatives : réessayez dans une heure.'; end if;
  select * into st from public.students where matricule = upper(trim(p_matricule)) and code_acces = trim(p_code);
  insert into public.portail_tentatives(matricule, succes) values (upper(trim(p_matricule)), st.id is not null);
  if st.id is null then raise exception 'Matricule ou code d''accès incorrect.'; end if;
  if st.site_id <> ps.site_id or not (st.filiere_id = any(ps.filiere_ids)) then raise exception 'Vous n''êtes pas inscrit(e) à cette séance.'; end if;
  if st.statut not in ('actif', 'preinscrit') then raise exception 'Votre dossier n''est pas actif : présentez-vous à l''administration.'; end if;
  insert into public.presences(presence_session_id, student_id, site_id, date) values (ps.id, st.id, ps.site_id, ps.date) on conflict do nothing;
  return jsonb_build_object('ok', true, 'nom', st.prenom || ' ' || st.nom, 'module', ps.module, 'heure', to_char(now() at time zone 'Africa/Brazzaville', 'HH24:MI'));
end $$;
grant execute on function public.marquer_presence(text, text, text) to anon, authenticated;
grant execute on function public.portail_etudiant(text, text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- 11. Sauvegardes automatiques quotidiennes
-- ---------------------------------------------------------------------
create table if not exists public.sauvegardes (
  id text primary key default gen_random_uuid()::text,
  auto boolean not null default true,
  taille integer,
  lignes integer,
  contenu jsonb not null,
  par text,
  created_at timestamptz not null default now()
);
alter table public.sauvegardes enable row level security;
drop policy if exists sauvegardes_select on public.sauvegardes;
create policy sauvegardes_select on public.sauvegardes for select to authenticated using (public.is_super());

create or replace function public.faire_sauvegarde(p_auto boolean default true) returns text
language plpgsql security definer set search_path = public as $$
declare t text; doc jsonb := '{}'::jsonb; part jsonb; n integer := 0; c integer; new_id text;
begin
  if not p_auto and not public.is_super() then raise exception 'Réservé au Super Administrateur.'; end if;
  if p_auto and auth.uid() is not null and not public.is_super() then raise exception 'Réservé au Super Administrateur.'; end if;
  foreach t in array array['settings','sites','secteurs','filieres','sessions','profiles','students','payments','expenses','evaluations','grades','schedules',
    'diplomas','jours_feries','formateurs','cours','emargements','pointages','rapports','fonds_dg_transferts','clotures','demandes_decaissement','budgets',
    'relances','alertes','presence_sessions','presences','rapprochements'] loop
    execute format('select coalesce(jsonb_agg(to_jsonb(x)), ''[]''::jsonb), count(*) from public.%I x', t) into part, c;
    doc := doc || jsonb_build_object(t, part); n := n + c;
  end loop;
  insert into public.sauvegardes(auto, contenu, lignes, taille, par)
  values (p_auto, jsonb_build_object('app', 'C-Tech MyAdmin', 'date', now(), 'tables', doc), n, length(doc::text),
    case when p_auto then 'Sauvegarde automatique' else (select nom_complet from public.profiles where id = auth.uid()) end)
  returning id into new_id;
  delete from public.sauvegardes where id in (select id from public.sauvegardes order by created_at desc offset 30);
  return new_id;
end $$;
revoke all on function public.faire_sauvegarde(boolean) from public, anon;
grant execute on function public.faire_sauvegarde(boolean) to authenticated;

-- Liste des sauvegardes sans le contenu (léger)
create or replace function public.liste_sauvegardes() returns table(id text, auto boolean, taille integer, lignes integer, par text, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select id, auto, taille, lignes, par, created_at from public.sauvegardes where public.is_super() order by created_at desc;
$$;
grant execute on function public.liste_sauvegardes() to authenticated;

-- ---------------------------------------------------------------------
-- 12. Tâches quotidiennes : rappels de réunion, clôtures manquantes, sauvegarde
-- ---------------------------------------------------------------------
create or replace function public.taches_quotidiennes() returns void
language plpgsql security definer set search_path = public as $$
declare a record; s record; hier date := (now() at time zone 'Africa/Brazzaville')::date - 1;
begin
  -- Rappel la veille des réunions
  for a in select * from public.alertes where not annulee and date_reunion between now() and now() + interval '36 hours' loop
    perform public.notify(p.id::text, null, 'reunion', 'attention', 'Rappel : ' || a.titre,
      'Prévue le ' || to_char(a.date_reunion at time zone 'Africa/Brazzaville', 'DD/MM/YYYY à HH24"h"MI') || coalesce(' · ' || a.lieu, ''), '#/alertes', jsonb_build_object('alerte_id', a.id))
    from public.profiles p where p.actif and (a.site_ids is null or p.role = 'super_admin' or p.site_id = any(a.site_ids));
  end loop;
  -- Caisse non clôturée la veille (site ayant eu des opérations)
  for s in select si.id, si.nom from public.sites si where si.actif
      and exists (select 1 from public.payments p where p.site_id = si.id and p.date_paiement = hier)
      and not exists (select 1 from public.clotures c where c.site_id = si.id and c.date = hier) loop
    perform public.notify('site_admins', s.id, 'cloture', 'urgent', 'Caisse non clôturée : ' || s.nom,
      'La caisse du ' || to_char(hier, 'DD/MM/YYYY') || ' de ' || s.nom || ' n''a pas été clôturée.', '#/finances/clotures', null);
  end loop;
  perform public.faire_sauvegarde(true);
  delete from public.notifications where lu_at is not null and created_at < now() - interval '90 days';
  delete from public.portail_tentatives where created_at < now() - interval '7 days';
end $$;
revoke all on function public.taches_quotidiennes() from public, anon, authenticated;

create extension if not exists pg_cron;
do $$ begin
  perform cron.unschedule('ctech-taches-quotidiennes');
exception when others then null; end $$;
select cron.schedule('ctech-taches-quotidiennes', '47 4 * * *', 'select public.taches_quotidiennes()');   -- 05h47 à Brazzaville

-- ---------------------------------------------------------------------
-- 13. Audit, verrou et temps réel pour les nouvelles tables
-- ---------------------------------------------------------------------
do $$ declare t text; begin
  foreach t in array array['clotures', 'demandes_decaissement', 'budgets', 'alertes', 'relances', 'rapprochements', 'presence_sessions'] loop
    execute format('drop trigger if exists zz_audit on public.%I', t);
    execute format('create trigger zz_audit after insert or update or delete on public.%I for each row execute function public.audit_trigger()', t);
  end loop;
  foreach t in array array['notifications', 'alertes', 'clotures', 'demandes_decaissement', 'budgets', 'relances', 'rapprochements', 'presences', 'presence_sessions'] loop
    begin execute format('alter publication supabase_realtime add table public.%I', t); exception when others then null; end;
  end loop;
end $$;
drop trigger if exists clotures_created_at on public.clotures;
create trigger clotures_created_at before insert or update on public.clotures for each row execute function public.force_created_at();

-- Codes d'accès des étudiants déjà inscrits (sans polluer le journal d'audit)
alter table public.students disable trigger zz_audit;
update public.students set code_acces = lpad((floor(random() * 1000000))::int::text, 6, '0') where code_acces is null;
alter table public.students enable trigger zz_audit;

-- Sécurité : seules les fonctions publiques voulues (espace étudiant, présence, vérification de reçu) sont ouvertes sans connexion
alter function public.fcfa(numeric) set search_path = public;
revoke execute on function public.alerte_vue(text, boolean), public.envoyer_notification(text, text, text, text, text), public.liste_sauvegardes(), public.faire_sauvegarde(boolean) from public, anon;
revoke execute on function public.alertes_notify(), public.caisse_cloturee(), public.clotures_guard(), public.demandes_guard(), public.expenses_after(), public.expenses_seuil() from public, anon, authenticated;
grant execute on function public.alerte_vue(text, boolean), public.envoyer_notification(text, text, text, text, text), public.liste_sauvegardes(), public.faire_sauvegarde(boolean) to authenticated;

-- ===== 20261207_formulaire_officiel.sql =====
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
