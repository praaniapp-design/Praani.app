-- Work-email declaration (replaces email OTP for now). Additive only.
alter table public.member_accounts
  add column if not exists work_email_declared_at timestamptz,
  add column if not exists work_email_declaration_version text;
alter table public.welcome_kit_claims
  add column if not exists work_email_declared_at timestamptz,
  add column if not exists work_email_declaration_version text;
