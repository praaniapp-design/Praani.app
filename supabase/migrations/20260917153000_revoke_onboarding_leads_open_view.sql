-- Lock down onboarding leads open view (PII).
-- Table already has RLS with no client policies; the view was still grantable via PostgREST.

revoke all on public.v_onboarding_leads_open from public, anon, authenticated;

do $$
begin
  execute 'alter view public.v_onboarding_leads_open set (security_invoker = true)';
exception
  when others then
    raise notice 'security_invoker not applied on v_onboarding_leads_open: %', sqlerrm;
end $$;
