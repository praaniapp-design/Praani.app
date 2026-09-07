-- PIN + DOB recovery, support resets, device unlock bookkeeping, practice rollups for dashboard.

alter table public.member_accounts
  add column if not exists dob_hash text,
  add column if not exists last_install_id text,
  add column if not exists pin_set_at timestamptz;

create table if not exists public.support_pin_resets (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  mobile text not null,
  organization_name text,
  organization_email text,
  note text,
  status text not null default 'pending'
    check (status in ('pending', 'resolved', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists support_pin_resets_status_idx
  on public.support_pin_resets (status, created_at desc);
create index if not exists support_pin_resets_mobile_idx
  on public.support_pin_resets (mobile);

alter table public.support_pin_resets enable row level security;

-- No client select/insert policies — writes only via service role (edge function).

-- Daily practice rollup for weekly / monthly Progress & ops dashboard.
create table if not exists public.member_practice_daily (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  sessions int not null default 0,
  minutes int not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, day)
);

create index if not exists member_practice_daily_day_idx
  on public.member_practice_daily (day);

alter table public.member_practice_daily enable row level security;

drop policy if exists "member_practice_daily_select_own" on public.member_practice_daily;
create policy "member_practice_daily_select_own"
  on public.member_practice_daily for select
  using (auth.uid() = user_id);

drop policy if exists "member_practice_daily_upsert_own" on public.member_practice_daily;
create policy "member_practice_daily_upsert_own"
  on public.member_practice_daily for insert
  with check (auth.uid() = user_id);

drop policy if exists "member_practice_daily_update_own" on public.member_practice_daily;
create policy "member_practice_daily_update_own"
  on public.member_practice_daily for update
  using (auth.uid() = user_id);

-- Convenience views for ops (service role / SQL editor).
create or replace view public.v_practice_weekly as
select
  user_id,
  date_trunc('week', day::timestamp)::date as week_start,
  sum(sessions)::int as sessions,
  sum(minutes)::int as minutes
from public.member_practice_daily
group by 1, 2;

create or replace view public.v_practice_monthly as
select
  user_id,
  date_trunc('month', day::timestamp)::date as month_start,
  sum(sessions)::int as sessions,
  sum(minutes)::int as minutes
from public.member_practice_daily
group by 1, 2;
