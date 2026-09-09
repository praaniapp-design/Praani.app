-- Free-onboarding leads (name + mobile) for ops follow-up / subscription push.
-- Not membership accounts — no PIN, no payment. Service-role writes only.

create table if not exists public.onboarding_leads (
  id uuid primary key default gen_random_uuid(),
  full_name text,
  mobile text,
  install_id text,
  user_id uuid references auth.users (id) on delete set null,
  source text not null default 'onboarding',
  status text not null default 'new'
    check (status in ('new', 'contacted', 'converted', 'dismissed')),
  converted_user_id uuid references auth.users (id) on delete set null,
  converted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint onboarding_leads_has_contact check (
    (mobile is not null and length(mobile) > 0)
    or (full_name is not null and length(trim(full_name)) > 0)
  )
);

-- One row per mobile when a number was given (NULLs allowed multiple times).
create unique index if not exists onboarding_leads_mobile_uidx
  on public.onboarding_leads (mobile);

-- Name-only leads keyed by install so Skip+name does not spam.
create unique index if not exists onboarding_leads_install_name_only_uidx
  on public.onboarding_leads (install_id)
  where mobile is null and install_id is not null;

create index if not exists onboarding_leads_created_idx
  on public.onboarding_leads (created_at desc);

create index if not exists onboarding_leads_status_idx
  on public.onboarding_leads (status, created_at desc);

alter table public.onboarding_leads enable row level security;
-- No client policies — edge function (service role) only.

-- Open leads that are not already paid members (by mobile username).
create or replace view public.v_onboarding_leads_open as
select
  l.id,
  l.full_name,
  l.mobile,
  l.install_id,
  l.source,
  l.status,
  l.created_at,
  l.updated_at,
  case when ma.user_id is not null then true else false end as already_member
from public.onboarding_leads l
left join public.member_accounts ma on ma.username = l.mobile
where l.status in ('new', 'contacted')
  and (
    l.mobile is null
    or ma.user_id is null
    or not exists (
      select 1
      from public.kit_payments kp
      where kp.user_id = ma.user_id
        and kp.status = 'captured'
    )
  );

comment on table public.onboarding_leads is
  'Free onboarding name/mobile for sales follow-up. Not a membership account.';
comment on view public.v_onboarding_leads_open is
  'Onboarding leads still eligible for subscription outreach.';
