-- Run this once in the Supabase SQL editor (Dashboard → SQL Editor).
-- Generic per-app key/value store: new mini apps need no schema changes.

create table if not exists public.app_data (
  user_id uuid not null references auth.users (id) on delete cascade,
  app_id text not null,
  key text not null,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, app_id, key)
);

alter table public.app_data enable row level security;

create policy "Users manage their own app data"
  on public.app_data
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
