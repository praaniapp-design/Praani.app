-- Praani payment tables — paste ALL of this into Supabase SQL Editor → Run once.
-- https://supabase.com/dashboard/project/dmjipukyyobvtyuwxowx/sql/new
-- Safe to re-run (uses IF NOT EXISTS / IF NOT EXISTS policies where possible).

-- === From 20260813150000_kit_payments_claims_push.sql ===

create table if not exists public.kit_payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  install_id text,
  razorpay_order_id text not null unique,
  razorpay_payment_id text unique,
  amount_paise integer not null,
  currency text not null default 'INR',
  base_amount_paise integer not null,
  gst_amount_paise integer not null,
  status text not null default 'created'
    check (status in ('created', 'captured', 'failed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists kit_payments_user_id_idx on public.kit_payments (user_id);
create index if not exists kit_payments_status_idx on public.kit_payments (status);

create table if not exists public.headphone_claims (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  payment_id uuid not null references public.kit_payments (id) on delete restrict,
  full_name text not null,
  organization_name text not null,
  ec_no text not null,
  branch_address text not null,
  mobile text not null,
  status text not null default 'pending'
    check (status in ('pending', 'packed', 'dispatched')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (payment_id),
  unique (ec_no)
);

create index if not exists headphone_claims_user_id_idx on public.headphone_claims (user_id);
create index if not exists headphone_claims_status_idx on public.headphone_claims (status);

create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  user_agent text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists push_subscriptions_user_id_idx on public.push_subscriptions (user_id);

alter table public.kit_payments enable row level security;
alter table public.headphone_claims enable row level security;
alter table public.push_subscriptions enable row level security;

drop policy if exists "kit_payments_select_own" on public.kit_payments;
create policy "kit_payments_select_own"
  on public.kit_payments for select
  using (auth.uid() = user_id);

drop policy if exists "headphone_claims_select_own" on public.headphone_claims;
create policy "headphone_claims_select_own"
  on public.headphone_claims for select
  using (auth.uid() = user_id);

drop policy if exists "headphone_claims_insert_own" on public.headphone_claims;
create policy "headphone_claims_insert_own"
  on public.headphone_claims for insert
  with check (auth.uid() = user_id);

drop policy if exists "push_subscriptions_select_own" on public.push_subscriptions;
create policy "push_subscriptions_select_own"
  on public.push_subscriptions for select
  using (auth.uid() = user_id);

drop policy if exists "push_subscriptions_insert_own" on public.push_subscriptions;
create policy "push_subscriptions_insert_own"
  on public.push_subscriptions for insert
  with check (auth.uid() = user_id);

drop policy if exists "push_subscriptions_update_own" on public.push_subscriptions;
create policy "push_subscriptions_update_own"
  on public.push_subscriptions for update
  using (auth.uid() = user_id);

drop policy if exists "push_subscriptions_delete_own" on public.push_subscriptions;
create policy "push_subscriptions_delete_own"
  on public.push_subscriptions for delete
  using (auth.uid() = user_id);

-- === From 20260813180000_membership_accounts.sql ===

alter table public.kit_payments
  add column if not exists work_email text,
  add column if not exists plan text,
  add column if not exists period_end timestamptz;

alter table public.kit_payments drop constraint if exists kit_payments_plan_check;
alter table public.kit_payments
  add constraint kit_payments_plan_check
  check (plan is null or plan in ('annual_full', 'annual_corporate', 'kit_legacy'));

create index if not exists kit_payments_period_end_idx
  on public.kit_payments (user_id, status, period_end);

update public.kit_payments
set
  period_end = created_at + interval '1 year',
  plan = coalesce(plan, 'kit_legacy')
where status = 'captured' and period_end is null;

create table if not exists public.member_accounts (
  user_id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique,
  pin_hash text not null,
  recovery_hash text not null,
  work_email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint member_username_format check (username ~ '^[a-z0-9][a-z0-9._-]{2,23}$')
);

create unique index if not exists member_accounts_username_idx
  on public.member_accounts (username);

alter table public.member_accounts enable row level security;

drop policy if exists "member_accounts_select_own" on public.member_accounts;
create policy "member_accounts_select_own"
  on public.member_accounts for select
  using (auth.uid() = user_id);

-- === From 20260813190000_phone_otp_members.sql ===

alter table public.member_accounts
  alter column pin_hash drop not null,
  alter column recovery_hash drop not null;

alter table public.member_accounts
  add column if not exists full_name text,
  add column if not exists organization_name text,
  add column if not exists member_type text;

alter table public.member_accounts drop constraint if exists member_accounts_member_type_check;
alter table public.member_accounts
  add constraint member_accounts_member_type_check
  check (member_type is null or member_type in ('corporate', 'other'));

create table if not exists public.member_otp_challenges (
  phone text primary key,
  otp_hash text not null,
  full_name text,
  expires_at timestamptz not null,
  attempts int not null default 0,
  created_at timestamptz not null default now()
);

alter table public.member_otp_challenges enable row level security;

create index if not exists member_accounts_member_type_idx
  on public.member_accounts (member_type);

-- === From 20260902173000_headphone_claim_org_email.sql ===

alter table public.headphone_claims
  add column if not exists organization_email text;

create index if not exists headphone_claims_organization_email_idx
  on public.headphone_claims (organization_email);

-- === From 20260902223000_member_pin_dob_support_practice.sql ===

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

-- === Invoice number series (PRAANI-YYYY-000001) ===
create table if not exists public.invoice_counters (
  year int primary key,
  last_n int not null default 0
);

alter table public.kit_payments
  add column if not exists invoice_number text;

create unique index if not exists kit_payments_invoice_number_uidx
  on public.kit_payments (invoice_number)
  where invoice_number is not null;

create or replace function public.allocate_invoice_number(p_payment_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_existing text;
  v_year int := extract(year from (now() at time zone 'Asia/Kolkata'))::int;
  v_next int;
  v_number text;
begin
  select invoice_number into v_existing
  from public.kit_payments
  where id = p_payment_id;

  if v_existing is not null and length(v_existing) > 0 then
    return v_existing;
  end if;

  insert into public.invoice_counters (year, last_n)
  values (v_year, 1)
  on conflict (year) do update
    set last_n = public.invoice_counters.last_n + 1
  returning last_n into v_next;

  v_number := 'PRAANI-' || v_year::text || '-' || lpad(v_next::text, 6, '0');

  update public.kit_payments
  set invoice_number = v_number
  where id = p_payment_id
    and (invoice_number is null or invoice_number = '');

  select invoice_number into v_existing
  from public.kit_payments
  where id = p_payment_id;

  return v_existing;
end;
$$;

revoke all on function public.allocate_invoice_number(uuid) from public;
grant execute on function public.allocate_invoice_number(uuid) to service_role;
