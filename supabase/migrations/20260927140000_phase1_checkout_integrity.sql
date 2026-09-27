-- Phase 1: checkout idempotency, duplicate-payment flag, finite membership end.
-- Does not delete payment rows. Does not change Razorpay ids.

alter table public.kit_payments
  add column if not exists idempotency_key text,
  add column if not exists duplicate_payment boolean not null default false;

create unique index if not exists kit_payments_user_idempotency_uidx
  on public.kit_payments (user_id, idempotency_key)
  where idempotency_key is not null;

-- One open checkout per member. Captured/failed/cancelled rows are unaffected.
create unique index if not exists kit_payments_one_open_checkout_uidx
  on public.kit_payments (user_id)
  where status = 'created';

create index if not exists kit_payments_duplicate_payment_idx
  on public.kit_payments (duplicate_payment)
  where duplicate_payment = true;

-- Captured rows with no end date were treated as active forever. Give them a
-- finite year from the payment time. Historical rows are updated, not deleted.
update public.kit_payments
set
  period_end = created_at + interval '365 days',
  updated_at = now()
where status = 'captured'
  and period_end is null;

alter table public.kit_payments
  drop constraint if exists kit_payments_captured_has_period;

alter table public.kit_payments
  add constraint kit_payments_captured_has_period
  check (status <> 'captured' or period_end is not null);

-- Deleting an auth user must not erase the payment ledger.
alter table public.kit_payments drop constraint if exists kit_payments_user_id_fkey;
alter table public.kit_payments
  add constraint kit_payments_user_id_fkey
  foreign key (user_id) references auth.users (id) on delete restrict;

do $$
begin
  if exists (
    select 1 from pg_constraint where conname = 'headphone_claims_user_id_fkey'
  ) then
    alter table public.welcome_kit_claims drop constraint headphone_claims_user_id_fkey;
  elsif exists (
    select 1 from pg_constraint where conname = 'welcome_kit_claims_user_id_fkey'
  ) then
    alter table public.welcome_kit_claims drop constraint welcome_kit_claims_user_id_fkey;
  end if;
end $$;

alter table public.welcome_kit_claims
  add constraint welcome_kit_claims_user_id_fkey
  foreign key (user_id) references auth.users (id) on delete restrict;
