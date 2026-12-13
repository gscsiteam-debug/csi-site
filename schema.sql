-- Supabase → SQL Editor → вставити й виконати

create table if not exists messages (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) <= 100),
  email text not null check (char_length(email) <= 150),
  message text not null check (char_length(message) <= 2000),
  created_at timestamptz default now()
);

create table if not exists news (
  id bigint generated always as identity primary key,
  title text not null,
  body text,
  published boolean default false,
  published_at timestamptz default now()
);

create table if not exists team (
  id bigint generated always as identity primary key,
  name text not null,
  role text not null,
  org text,
  sort int default 0
);

alter table messages enable row level security;
alter table news enable row level security;
alter table team enable row level security;

-- Відвідувачі можуть лише надсилати повідомлення (читати їх можуть тільки адміни в Dashboard)
create policy "anyone can send message" on messages for insert to anon with check (true);
-- Публічне читання лише опублікованих новин і команди
create policy "read published news" on news for select to anon using (published);
create policy "read team" on team for select to anon using (true);
