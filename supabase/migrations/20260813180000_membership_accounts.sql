-- Yearly membership + username/PIN accounts.
-- Payments stay on kit_payments; captured rows with period_end unlock Pro.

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

-- Existing captured kit payments count as one year from created_at.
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
