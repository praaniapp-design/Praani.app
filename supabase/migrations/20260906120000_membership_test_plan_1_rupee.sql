-- Allow temporary ₹1 smoke-test membership plan (remove later).

alter table public.kit_payments drop constraint if exists kit_payments_plan_check;
alter table public.kit_payments
  add constraint kit_payments_plan_check
  check (plan is null or plan in ('annual_full', 'annual_corporate', 'annual_test', 'kit_legacy'));

alter table public.member_accounts drop constraint if exists member_accounts_member_type_check;
alter table public.member_accounts
  add constraint member_accounts_member_type_check
  check (member_type is null or member_type in ('corporate', 'other', 'test'));
