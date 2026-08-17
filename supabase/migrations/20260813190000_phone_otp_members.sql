-- Phone + OTP membership. Username is the 10-digit Indian mobile.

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
