-- Member confirmed the name printed on payment receipts (first-download sheet / Profile).
alter table public.member_accounts
  add column if not exists billing_name_confirmed boolean not null default false;
