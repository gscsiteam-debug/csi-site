-- Заявки з форми «Контакти». SQL Editor → Run (ПІСЛЯ panel.sql). Можна запускати повторно.
create table if not exists public.requests(
 id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(),
 full_name text not null check(char_length(full_name) between 2 and 200),
 phone text not null check(char_length(phone) between 5 and 30),
 email text not null check(char_length(email) between 5 and 200),
 topic text not null check(topic in ('consultation','violence')),
 message text not null check(char_length(message) between 5 and 5000),
 reply_method text check(reply_method in ('Письмова відповідь','Телефонна консультація','Онлайн-зустріч')),
 contact_time text check(char_length(contact_time)<=200),
 consent boolean not null check(consent), status text not null default 'new');
alter table public.requests enable row level security;
grant usage on schema public to anon, authenticated;
revoke all on public.requests from anon, authenticated;
grant insert on public.requests to anon, authenticated;
grant select, update(status) on public.requests to authenticated;
drop policy if exists "anon insert only" on public.requests;
create policy "anon insert only" on public.requests for insert to anon, authenticated with check (consent and status='new');
drop policy if exists req_read on public.requests;
create policy req_read on public.requests for select to authenticated using (public.has_perm('inbox'));
drop policy if exists req_upd on public.requests;
create policy req_upd on public.requests for update to authenticated using (public.has_perm('inbox')) with check (public.has_perm('inbox'));
notify pgrst, 'reload schema';
