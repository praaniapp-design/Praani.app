-- Org email magic-link verification for headphone claims (not Auth login).

alter table public.member_accounts
  add column if not exists work_email_verified_at timestamptz,
  add column if not exists work_email_pending text;

create table if not exists public.org_email_verify_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  email text not null,
  token_hash text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists org_email_verify_tokens_user_id_idx
  on public.org_email_verify_tokens (user_id);

create index if not exists org_email_verify_tokens_expires_idx
  on public.org_email_verify_tokens (expires_at)
  where used_at is null;

alter table public.org_email_verify_tokens enable row level security;
-- No client policies: service_role only via edge functions.
