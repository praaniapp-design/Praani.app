-- Google sign-in. Phone stays the username for OTP members.
-- Google members keep a non-phone username and store the provider email separately
-- from organization work_email. Payments and claims record that email beside user_id.

alter table public.member_accounts
  add column if not exists auth_email text,
  add column if not exists auth_provider text,
  add column if not exists reminder_mobile text;

comment on column public.member_accounts.auth_email is
  'Sign-in email from the identity provider. Distinct from work_email.';
comment on column public.member_accounts.auth_provider is
  'phone or google.';
comment on column public.member_accounts.reminder_mobile is
  'Optional mobile for reminders. Not a sign-in factor.';

create unique index if not exists member_accounts_auth_email_uidx
  on public.member_accounts (auth_email)
  where auth_email is not null;

alter table public.kit_payments
  add column if not exists payer_email text;

comment on column public.kit_payments.payer_email is
  'Email of the signed-in payer (Google). Null for phone OTP checkouts.';

alter table public.welcome_kit_claims
  add column if not exists account_email text;

comment on column public.welcome_kit_claims.account_email is
  'Sign-in email on the member who submitted the claim.';
