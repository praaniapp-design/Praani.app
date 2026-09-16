alter table public.member_accounts
  add column if not exists pin_failed_attempts integer not null default 0,
  add column if not exists pin_locked_until timestamptz null;

alter table public.member_accounts
  add column if not exists billing_address text,
  add column if not exists billing_mobile text,
  add column if not exists billing_employee_id text;

alter table public.kit_payments
  add column if not exists billing_address text,
  add column if not exists billing_mobile text,
  add column if not exists billing_employee_id text;
