alter table public.headphone_claims
  add column if not exists organization_email text;

create index if not exists headphone_claims_organization_email_idx
  on public.headphone_claims (organization_email);
