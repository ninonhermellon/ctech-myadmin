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
