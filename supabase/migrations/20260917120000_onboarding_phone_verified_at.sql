-- Durable device OTP attestation for onboarding → membership without a second SMS.
-- MSG91 access-tokens are one-shot; after verify-otp-token we trust install+phone for a window.

alter table public.onboarding_leads
  add column if not exists phone_verified_at timestamptz;

create index if not exists onboarding_leads_phone_verified_idx
  on public.onboarding_leads (mobile, install_id, phone_verified_at desc)
  where phone_verified_at is not null;

comment on column public.onboarding_leads.phone_verified_at is
  'When MSG91 OTP was server-verified for this lead (enables pay without re-OTP on same install).';
