-- Supabase → SQL Editor → вставити й виконати (після schema.sql)

alter table messages add column if not exists handled boolean default false;

create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  email text,
  full_name text,
  status text not null default 'pending' check (status in ('pending','member','admin','rejected')),
  access text[] not null default '{}',
  created_at timestamptz default now()
);

create table if not exists materials (
  id bigint generated always as identity primary key,
  title text not null,
  body text,
  section text not null,
  created_at timestamptz default now()
);

create or replace function is_admin() returns boolean
language sql security definer set search_path = public stable as
$$ select exists (select 1 from profiles where id = auth.uid() and status = 'admin') $$;

create or replace function my_access() returns text[]
language sql security definer set search_path = public stable as
$$ select coalesce((select access from profiles where id = auth.uid() and status in ('member','admin')), '{}') $$;

-- Кожен новий користувач автоматично отримує профіль зі статусом "очікує"
create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''));
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

alter table profiles enable row level security;
alter table materials enable row level security;

-- Публічні політики: тепер і для користувачів, що увійшли в кабінет
drop policy if exists "anyone can send message" on messages;
drop policy if exists "read published news" on news;
drop policy if exists "read team" on team;
create policy "anyone can send message" on messages for insert to anon, authenticated with check (true);
create policy "read published news" on news for select to anon, authenticated using (published);
create policy "read team" on team for select to anon, authenticated using (true);

-- Адміністратор керує всім
create policy "admin messages" on messages for all to authenticated using (is_admin()) with check (is_admin());
create policy "admin news" on news for all to authenticated using (is_admin()) with check (is_admin());
create policy "admin team" on team for all to authenticated using (is_admin()) with check (is_admin());
create policy "admin profiles" on profiles for all to authenticated using (is_admin()) with check (is_admin());
create policy "admin materials" on materials for all to authenticated using (is_admin()) with check (is_admin());

-- Користувач бачить лише свій профіль (змінити його не може — тільки адміністратор)
create policy "own profile" on profiles for select to authenticated using (id = auth.uid());
-- Члени бачать матеріали лише з відкритих їм розділів
create policy "members read materials" on materials for select to authenticated using (section = any (my_access()));
