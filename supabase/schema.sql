create table public.requests(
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
create policy "anon insert only" on public.requests for insert to anon with check (consent and status='new');
