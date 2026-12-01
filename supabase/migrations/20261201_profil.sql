-- =====================================================================
--  Menu Profil : champs personnels, nom d'utilisateur, avatar
-- =====================================================================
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
