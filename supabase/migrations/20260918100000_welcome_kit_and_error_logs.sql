-- Rename headphone_claims → welcome_kit_claims (product copy: Welcome Kit).
-- Add app_error_logs for production crash / API error reporting (service-role write only).

-- ── 1. Rename table ──────────────────────────────────────────────────────────
alter table if exists public.headphone_claims rename to welcome_kit_claims;

-- Indexes (rename if present)
do $$
begin
  if exists (
    select 1 from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where c.relname = 'headphone_claims_user_id_idx' and n.nspname = 'public'
  ) then
    alter index public.headphone_claims_user_id_idx rename to welcome_kit_claims_user_id_idx;
  end if;
  if exists (
    select 1 from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where c.relname = 'headphone_claims_status_idx' and n.nspname = 'public'
  ) then
    alter index public.headphone_claims_status_idx rename to welcome_kit_claims_status_idx;
  end if;
  if exists (
    select 1 from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where c.relname = 'headphone_claims_organization_email_idx' and n.nspname = 'public'
  ) then
    alter index public.headphone_claims_organization_email_idx
      rename to welcome_kit_claims_organization_email_idx;
  end if;
end $$;

-- RLS policy rename (select_own still exists; insert_own was dropped in wave0)
do $$
begin
  if exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'welcome_kit_claims'
      and policyname = 'headphone_claims_select_own'
  ) then
    alter policy "headphone_claims_select_own" on public.welcome_kit_claims
      rename to "welcome_kit_claims_select_own";
  end if;
end $$;

comment on table public.welcome_kit_claims is
  'Corporate Welcome Kit shipping claims after captured membership payment.';

-- ── 2. App error logs (edge / service-role write only) ───────────────────────
create table if not exists public.app_error_logs (
  id          uuid primary key default gen_random_uuid(),
  install_id  text,
  user_id     uuid references auth.users (id) on delete set null,
  error_type  text not null
    check (error_type in ('crash', 'api', 'payment', 'auth', 'otp', 'unknown')),
  message     text not null,
  context     jsonb,
  app_version text,
  created_at  timestamptz not null default now()
);

create index if not exists app_error_logs_created_at_idx
  on public.app_error_logs (created_at desc);

create index if not exists app_error_logs_error_type_idx
  on public.app_error_logs (error_type, created_at desc);

create index if not exists app_error_logs_install_id_idx
  on public.app_error_logs (install_id)
  where install_id is not null;

alter table public.app_error_logs enable row level security;
-- No client policies: only service-role / log-client-error edge function writes.

comment on table public.app_error_logs is
  'Client and crash reports for solo-maintainer debugging. Feed to Cursor/AI for fixes.';
