-- Follow-up lead data (additive). Consent is explicit opt-in with a timestamp and copy version (DPDP).
alter table public.onboarding_leads
  add column if not exists email text,
  add column if not exists followup_consent boolean not null default false,
  add column if not exists followup_consent_at timestamptz,
  add column if not exists followup_consent_version text,
  add column if not exists utm_source text,
  add column if not exists utm_medium text,
  add column if not exists utm_campaign text,
  add column if not exists referrer text,
  add column if not exists landing_path text,
  add column if not exists onboarding_answers jsonb not null default '{}'::jsonb,
  add column if not exists last_active_at timestamptz;

-- One lead per mobile (checked: no duplicates exist on 28 Oct 2026).
create unique index if not exists onboarding_leads_mobile_uniq on public.onboarding_leads (mobile) where mobile is not null;
create index if not exists onboarding_leads_install_idx on public.onboarding_leads (install_id);

-- Read-only follow-up list: verified phone (lead OTP or member account) with no captured payment.
create or replace view public.signed_up_not_paid with (security_invoker = true) as
with people as (
  select l.mobile,
         coalesce(ma.full_name, l.full_name) as full_name,
         coalesce(l.email, ma.work_email) as email,
         ma.user_id,
         ma.member_type,
         ma.organization_name,
         l.phone_verified_at,
         ma.created_at as member_created_at,
         l.created_at as lead_created_at,
         greatest(l.last_active_at, l.updated_at, ma.updated_at) as last_active_at,
         coalesce(l.followup_consent, false) as followup_consent,
         l.followup_consent_at,
         l.utm_source, l.utm_medium, l.utm_campaign, l.referrer, l.landing_path,
         l.onboarding_answers,
         l.source
  from public.onboarding_leads l
  full outer join public.member_accounts ma on ma.username = l.mobile
  where coalesce(l.mobile, ma.username) is not null
    and (l.phone_verified_at is not null or ma.user_id is not null)
)
select p.*,
       case
         when exists (select 1 from public.kit_payments k where k.user_id = p.user_id and k.status = 'created') then 'checkout_started'
         when exists (select 1 from public.kit_payments k where k.user_id = p.user_id and k.status = 'failed') then 'payment_failed'
         when p.user_id is not null then 'account_no_payment'
         else 'verified_phone_only'
       end as plan_status,
       date_part('day', now() - coalesce(p.member_created_at, p.phone_verified_at))::int as days_since_signup
from people p
where p.user_id is null
   or not exists (select 1 from public.kit_payments k where k.user_id = p.user_id and k.status = 'captured');

revoke all on public.signed_up_not_paid from anon, authenticated;
comment on view public.signed_up_not_paid is 'Follow-up list. Contact only rows with followup_consent = true.';
