-- =====================================================================
--  Finances : verrouillage des opérations après 6 heures
--             + rapports financiers (quotidien, hebdomadaire, mensuel, annuel)
-- =====================================================================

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
