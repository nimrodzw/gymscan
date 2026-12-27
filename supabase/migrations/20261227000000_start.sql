-- One row per person: their answers and progress.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null check (pg_column_size(data) < 262144),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "read own profile" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "add own profile" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy "change own profile" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
grant select, insert, update on public.profiles to authenticated;

-- One row per photo check. Only the server writes here; it keeps a daily limit per person. Photos are never stored.
create table public.scans (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  machine_id text,
  confidence text,
  created_at timestamptz not null default now()
);
create index scans_user_day on public.scans (user_id, created_at desc);
alter table public.scans enable row level security;
create policy "read own scans" on public.scans for select to authenticated using ((select auth.uid()) = user_id);
grant select on public.scans to authenticated;
grant select, insert, update, delete on public.scans to service_role;
grant select, insert, update, delete on public.profiles to service_role;
