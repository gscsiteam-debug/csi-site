-- ГС «ЦСІ»: панель для членів Спілки. Виконайте в Supabase → SQL Editor ПІСЛЯ schema.sql.
-- Скрипт можна запускати повторно: об'єкти, що вже існують, не дублюються.

-- ============ 1. Учасники та права ============
create table if not exists public.members(
  email text primary key check (email = lower(email)),
  full_name text not null default '',
  "position" text not null default '',
  level text not null default 'member' check (level in ('member','body')),   -- body = керівні та контрольні органи
  perms text[] not null default '{}' check (perms <@ array['site','news','docs','users','inbox']),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  last_login timestamptz
);
alter table public.members enable row level security;

create or replace function public.jwt_email() returns text language sql stable as
$$ select lower(coalesce(auth.jwt()->>'email','')) $$;

create or replace function public.is_member() returns boolean language sql stable security definer set search_path=public as
$$ select exists(select 1 from members m where m.email=jwt_email() and m.active) $$;

create or replace function public.is_body() returns boolean language sql stable security definer set search_path=public as
$$ select exists(select 1 from members m where m.email=jwt_email() and m.active and m.level='body') $$;

create or replace function public.has_perm(p text) returns boolean language sql stable security definer set search_path=public as
$$ select exists(select 1 from members m where m.email=jwt_email() and m.active and p = any(m.perms)) $$;

-- чи внесено адресу до списку (перед відправленням коду; без цього код не надсилається)
create or replace function public.can_login(e text) returns boolean language sql stable security definer set search_path=public as
$$ select exists(select 1 from members m where m.email=lower(trim(e)) and m.active) $$;
grant execute on function public.can_login(text) to anon, authenticated;

-- перелік тих, кому можна надсилати заяви (лише ім'я та посада)
create or replace function public.recipients() returns table(email text, full_name text, "position" text)
language sql stable security definer set search_path=public as
$$ select m.email, m.full_name, m."position" from members m
   where m.active and 'inbox' = any(m.perms) and public.is_member() order by m.full_name $$;
grant execute on function public.recipients() to authenticated;

create or replace function public.touch_login() returns void language sql security definer set search_path=public as
$$ update members set last_login=now() where email=jwt_email() $$;
grant execute on function public.touch_login() to authenticated;

drop policy if exists members_select on public.members;
create policy members_select on public.members for select to authenticated using (email=jwt_email() or has_perm('users'));
drop policy if exists members_write on public.members;
create policy members_write on public.members for all to authenticated using (has_perm('users')) with check (has_perm('users'));

-- не можна позбавити доступу останнього адміністратора
create or replace function public.protect_last_admin() returns trigger language plpgsql as $$
declare risky boolean := false;
begin
  if 'users' = any(old.perms) then
    if tg_op = 'DELETE' then risky := true;
    else risky := (not ('users' = any(new.perms))) or (not new.active) or (new.email <> old.email);
    end if;
    if risky and (select count(*) from public.members where 'users'=any(perms) and active and email<>old.email)=0 then
      raise exception 'Не можна позбавити доступу останнього адміністратора';
    end if;
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $$;
drop trigger if exists trg_protect_last_admin on public.members;
create trigger trg_protect_last_admin before update or delete on public.members for each row execute function public.protect_last_admin();

-- ============ 2. Тексти сайту (редагування «на місці») ============
create table if not exists public.site_content(
  key text primary key, value text not null, updated_by text, updated_at timestamptz not null default now());
alter table public.site_content enable row level security;
drop policy if exists sc_read on public.site_content;
create policy sc_read on public.site_content for select to anon, authenticated using (true);
drop policy if exists sc_write on public.site_content;
create policy sc_write on public.site_content for all to authenticated using (has_perm('site')) with check (has_perm('site'));

create table if not exists public.site_history(
  id bigserial primary key, key text not null, old_value text, new_value text, changed_by text, changed_at timestamptz not null default now());
alter table public.site_history enable row level security;
drop policy if exists sh_read on public.site_history;
create policy sh_read on public.site_history for select to authenticated using (has_perm('site'));

create or replace function public.log_site_change() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if tg_op='DELETE' then insert into site_history(key,old_value,new_value,changed_by) values (old.key,old.value,null,jwt_email());
  elsif tg_op='UPDATE' then
    new.updated_by := jwt_email(); new.updated_at := now();
    insert into site_history(key,old_value,new_value,changed_by) values (new.key,old.value,new.value,jwt_email());
  else new.updated_by := jwt_email(); insert into site_history(key,old_value,new_value,changed_by) values (new.key,null,new.value,jwt_email());
  end if;
  if tg_op='DELETE' then return old; end if;
  return new;
end $$;
drop trigger if exists trg_site_log on public.site_content;
create trigger trg_site_log before insert or update or delete on public.site_content for each row execute function public.log_site_change();

-- ============ 3. Новини та кейси ============
create table if not exists public.news(
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'news' check (kind in ('news','case')),
  title text not null check (char_length(title) between 1 and 300),
  body text not null default '' check (char_length(body) <= 5000),
  image_url text, link_url text,
  published_on date not null default current_date,
  published boolean not null default true,
  created_by text, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
alter table public.news enable row level security;
drop policy if exists news_read on public.news;
create policy news_read on public.news for select to anon, authenticated using (published or has_perm('news'));
drop policy if exists news_write on public.news;
create policy news_write on public.news for all to authenticated using (has_perm('news')) with check (has_perm('news'));

-- ============ 4. Матеріали для ознайомлення (положення, політики) ============
create table if not exists public.documents(
  id uuid primary key default gen_random_uuid(),
  title text not null, category text not null default 'Положення',
  body_html text not null default '',
  audience text not null default 'members' check (audience in ('members','body')),
  published boolean not null default true, sort int not null default 0,
  updated_by text, updated_at timestamptz not null default now());
alter table public.documents enable row level security;
drop policy if exists doc_read on public.documents;
create policy doc_read on public.documents for select to authenticated using (
  has_perm('docs') or (published and ((audience='members' and is_member()) or (audience='body' and is_body()))));
drop policy if exists doc_write on public.documents;
create policy doc_write on public.documents for all to authenticated using (has_perm('docs')) with check (has_perm('docs'));

create table if not exists public.doc_views(
  id bigserial primary key, doc_id uuid references public.documents(id) on delete cascade, email text not null, viewed_at timestamptz not null default now());
alter table public.doc_views enable row level security;
drop policy if exists dv_ins on public.doc_views;
create policy dv_ins on public.doc_views for insert to authenticated with check (email=jwt_email() and is_member());
drop policy if exists dv_sel on public.doc_views;
create policy dv_sel on public.doc_views for select to authenticated using (has_perm('users') or has_perm('docs'));

-- ============ 5. Шаблони заяв і надіслані документи ============
create table if not exists public.templates(
  id uuid primary key default gen_random_uuid(),
  title text not null, description text not null default '',
  file_path text, recipient_email text,
  created_at timestamptz not null default now());
alter table public.templates enable row level security;
drop policy if exists tpl_read on public.templates;
create policy tpl_read on public.templates for select to authenticated using (is_member());
drop policy if exists tpl_write on public.templates;
create policy tpl_write on public.templates for all to authenticated using (has_perm('docs')) with check (has_perm('docs'));

create table if not exists public.submissions(
  id uuid primary key default gen_random_uuid(),
  from_email text not null, from_name text not null default '',
  to_email text not null,
  template_id uuid references public.templates(id) on delete set null,
  title text not null check (char_length(title) between 1 and 300),
  note text not null default '' check (char_length(note) <= 3000),
  file_path text, file_name text,
  status text not null default 'new' check (status in ('new','viewed','accepted','needs_fix','rejected')),
  reply text not null default '' check (char_length(reply) <= 3000),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
alter table public.submissions enable row level security;
drop policy if exists sub_read on public.submissions;
create policy sub_read on public.submissions for select to authenticated using (
  from_email=jwt_email() or (to_email=jwt_email() and has_perm('inbox')));
drop policy if exists sub_ins on public.submissions;
create policy sub_ins on public.submissions for insert to authenticated with check (
  is_member() and from_email=jwt_email() and status='new' and reply='' and
  exists(select 1 from members r where r.email=to_email and r.active and 'inbox'=any(r.perms)));
drop policy if exists sub_upd on public.submissions;
create policy sub_upd on public.submissions for update to authenticated using (to_email=jwt_email() and has_perm('inbox')) with check (to_email=jwt_email() and has_perm('inbox'));
-- одержувач може змінювати лише статус і відповідь
revoke update on public.submissions from authenticated;
grant update(status, reply) on public.submissions to authenticated;
create or replace function public.touch_submission() returns trigger language plpgsql as $$ begin new.updated_at:=now(); return new; end $$;
drop trigger if exists trg_sub_touch on public.submissions;
create trigger trg_sub_touch before update on public.submissions for each row execute function public.touch_submission();

-- ============ 6. Сховища файлів ============
insert into storage.buckets(id,name,public) values ('media','media',true) on conflict (id) do nothing;          -- фото до новин
insert into storage.buckets(id,name,public) values ('templates','templates',false) on conflict (id) do nothing;   -- шаблони заяв
insert into storage.buckets(id,name,public) values ('submissions','submissions',false) on conflict (id) do nothing; -- надіслані документи

drop policy if exists media_read on storage.objects;
create policy media_read on storage.objects for select to anon, authenticated using (bucket_id='media');
drop policy if exists media_write on storage.objects;
create policy media_write on storage.objects for all to authenticated using (bucket_id='media' and (has_perm('news') or has_perm('site'))) with check (bucket_id='media' and (has_perm('news') or has_perm('site')));

drop policy if exists tplfile_read on storage.objects;
create policy tplfile_read on storage.objects for select to authenticated using (bucket_id='templates' and is_member());
drop policy if exists tplfile_write on storage.objects;
create policy tplfile_write on storage.objects for all to authenticated using (bucket_id='templates' and has_perm('docs')) with check (bucket_id='templates' and has_perm('docs'));

drop policy if exists subfile_ins on storage.objects;
create policy subfile_ins on storage.objects for insert to authenticated with check (
  bucket_id='submissions' and is_member() and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists subfile_read on storage.objects;
create policy subfile_read on storage.objects for select to authenticated using (
  bucket_id='submissions' and (
    (storage.foldername(name))[1]=auth.uid()::text
    or exists(select 1 from public.submissions s where s.file_path=storage.objects.name and s.to_email=jwt_email() and has_perm('inbox'))));

-- ============ 7. ПЕРШИЙ АДМІНІСТРАТОР (Голова Спілки) ============
insert into public.members(email, full_name, "position", level, perms)
values ('e4885734@gmail.com', 'Зубченко Едуард Вікторович', 'Голова Спілки', 'body', array['site','news','docs','users','inbox'])
on conflict (email) do update set level='body', perms=array['site','news','docs','users','inbox'], active=true;
