-- Вхід за паролем + самореєстрація. Виконайте в Supabase → SQL Editor ПІСЛЯ panel.sql.
-- ПЕРЕД запуском замініть ВАШ_ПАРОЛЬ (двічі нічого міняти не треба, лише в рядку pass).
create extension if not exists pgcrypto with schema extensions;

-- 1. Пароль адміністратора
do $$
declare
  adm  text := 'e4885734@gmail.com';
  pass text := 'ВАШ_ПАРОЛЬ';
begin
  if pass = 'ВАШ_' || 'ПАРОЛЬ' or length(pass) < 8 then
    raise exception 'Впишіть свій пароль (щонайменше 8 символів) замість ВАШ_ПАРОЛЬ';
  end if;
  update auth.users set encrypted_password = extensions.crypt(pass, extensions.gen_salt('bf')),
    email_confirmed_at = coalesce(email_confirmed_at, now()), updated_at = now()
  where lower(email) = adm;
  if not found then
    raise exception 'Спочатку створіть %: Authentication → Users → Add user, потім запустіть скрипт ще раз', adm;
  end if;
  update public.members set active = true, level = 'body', perms = array['site','news','docs','users','inbox'] where email = adm;
end $$;

-- 2. Кожна нова реєстрація чекає на підтвердження адміністратором
create or replace function public.on_register() returns trigger language plpgsql security definer set search_path=public as $$
begin
  insert into members(email, full_name, active)
  values (lower(new.email), left(coalesce(new.raw_user_meta_data->>'full_name',''),200), false)
  on conflict (email) do update set active = false;
  return new;
end $$;
drop trigger if exists trg_on_register on auth.users;
create trigger trg_on_register after insert on auth.users for each row execute function public.on_register();

-- Без підтвердження пошти не можна дозволяти змінювати адресу (інакше можна привласнити чужу)
create or replace function public.block_email_change() returns trigger language plpgsql as $$
begin
  if new.email is distinct from old.email or coalesce(new.email_change,'') <> '' then
    raise exception 'Зміну електронної адреси вимкнено';
  end if;
  return new;
end $$;
drop trigger if exists trg_block_email_change on auth.users;
create trigger trg_block_email_change before update on auth.users for each row execute function public.block_email_change();

-- 3. Зміна пароля учасника (лише з правом «Учасники та доступи»)
create or replace function public.admin_set_password(target text, new_password text) returns void
language plpgsql security definer set search_path=public as $$
declare uid uuid;
begin
  if not coalesce(has_perm('users'), false) then raise exception 'Недостатньо прав'; end if;
  if length(coalesce(new_password,'')) < 8 or octet_length(new_password) > 72 then
    raise exception 'Пароль: від 8 символів (не задовгий)';
  end if;
  select id into uid from auth.users where lower(email) = lower(trim(target));
  if uid is null then raise exception 'Ця людина ще не зареєструвалася'; end if;
  update auth.users set encrypted_password = extensions.crypt(new_password, extensions.gen_salt('bf')), updated_at = now() where id = uid;
  if uid <> auth.uid() then delete from auth.sessions where user_id = uid; end if;
end $$;
revoke all on function public.admin_set_password(text,text) from public, anon;
grant execute on function public.admin_set_password(text,text) to authenticated;
