-- Wave 0 security hardening:
-- 1. PIN attempt counters + lockout columns on member_accounts
-- 2. Drop client insert on headphone_claims (edge function only)
-- 3. Allow cancelled status on kit_payments for open-order dedup

alter table public.member_accounts
  add column if not exists pin_failed_attempts integer not null default 0,
  add column if not exists pin_locked_until timestamptz null;

comment on column public.member_accounts.pin_failed_attempts is
  'Consecutive failed unlock attempts; reset on success.';
comment on column public.member_accounts.pin_locked_until is
  'If set and in the future, unlock is rejected until this time.';

-- Claims must go through submit-headphone-claim (email verify + paid check).
drop policy if exists "headphone_claims_insert_own" on public.headphone_claims;

-- Open-order cancellation for double-charge protection.
do $$
begin
  if exists (
    select 1 from pg_constraint
    where conname = 'kit_payments_status_check'
  ) then
    alter table public.kit_payments drop constraint kit_payments_status_check;
  end if;
exception when undefined_object then
  null;
end $$;

alter table public.kit_payments
  drop constraint if exists kit_payments_status_check;

alter table public.kit_payments
  add constraint kit_payments_status_check
  check (status in ('created', 'captured', 'failed', 'refunded', 'cancelled'));
