-- Snapshot billing details on the captured payment so the receipt stays
-- stable if the member later edits their profile.

alter table public.kit_payments
  add column if not exists billing_organization text,
  add column if not exists billing_city text,
  add column if not exists billing_state text;

alter table public.member_accounts
  add column if not exists billing_city text,
  add column if not exists billing_state text;
