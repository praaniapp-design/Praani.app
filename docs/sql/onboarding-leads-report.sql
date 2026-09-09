-- Onboarding leads report (free name + mobile). Run in Supabase SQL editor.

-- All free onboard captures (newest first)
select
  full_name,
  mobile,
  status,
  source,
  install_id,
  created_at,
  updated_at
from public.onboarding_leads
order by created_at desc;

-- Open leads for subscription follow-up (excludes converted / paid members)
select *
from public.v_onboarding_leads_open
order by created_at desc;

-- Counts
select
  count(*) filter (where mobile is not null) as with_mobile,
  count(*) filter (where mobile is null and full_name is not null) as name_only,
  count(*) filter (where status = 'new') as status_new,
  count(*) filter (where status = 'converted') as converted,
  count(*) as total
from public.onboarding_leads;

-- Mark contacted after outreach
-- update public.onboarding_leads set status = 'contacted', updated_at = now() where id = '...';
