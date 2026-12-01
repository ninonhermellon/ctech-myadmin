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
