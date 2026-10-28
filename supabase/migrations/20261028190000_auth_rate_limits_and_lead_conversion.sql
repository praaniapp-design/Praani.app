-- Durable OTP/sign-in rate limits (replaces per-isolate memory) and
-- lead conversion only on a captured payment (reads kit_payments, never writes it).

create table if not exists public.auth_rate_hits (
  id bigserial primary key,
  bucket text not null,
  created_at timestamptz not null default now()
);
create index if not exists auth_rate_hits_bucket_at on public.auth_rate_hits (bucket, created_at desc);
alter table public.auth_rate_hits enable row level security;
revoke all on public.auth_rate_hits from anon, authenticated;

-- p_rules: [{"key":"otp:phone:98..","window":600,"max":5}, ...]
-- Returns 0 when allowed (and records one hit per rule), else seconds until the oldest
-- hit in the tightest blocking window expires.
create or replace function public.auth_rate_take(p_rules jsonb)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  r jsonb;
  n int;
  oldest timestamptz;
  wait int := 0;
begin
  for r in select * from jsonb_array_elements(p_rules) loop
    perform pg_advisory_xact_lock(hashtext(r->>'key'));
    select count(*), min(created_at) into n, oldest
      from (select created_at from auth_rate_hits
             where bucket = r->>'key'
               and created_at > now() - make_interval(secs => (r->>'window')::int)
             order by created_at desc
             limit (r->>'max')::int) s;
    if n >= (r->>'max')::int then
      wait := greatest(wait, ceil(extract(epoch from (oldest + make_interval(secs => (r->>'window')::int) - now())))::int, 1);
    end if;
  end loop;
  if wait > 0 then
    return wait;
  end if;
  insert into auth_rate_hits (bucket) select e->>'key' from jsonb_array_elements(p_rules) e;
  return 0;
end;
$$;
revoke all on function public.auth_rate_take(jsonb) from public, anon, authenticated;
grant execute on function public.auth_rate_take(jsonb) to service_role;

-- Lead "converted" only when that person has a captured payment.
create or replace function public.sync_lead_conversions()
returns integer
language sql
security definer
set search_path = public
as $$
  with paid as (
    select m.username as mobile, m.user_id, min(k.created_at) as paid_at
      from member_accounts m
      join kit_payments k on k.user_id = m.user_id and k.status = 'captured'
     group by m.username, m.user_id
  ), upd as (
    update onboarding_leads l
       set status = 'converted',
           converted_user_id = paid.user_id,
           converted_at = coalesce(l.converted_at, paid.paid_at),
           updated_at = now()
      from paid
     where l.mobile = paid.mobile and l.status is distinct from 'converted'
    returning 1
  )
  select count(*)::int from upd;
$$;
revoke all on function public.sync_lead_conversions() from public, anon, authenticated;

-- Undo the early "converted" marks (registered, never paid).
update onboarding_leads l
   set status = 'new', converted_at = null, converted_user_id = null, updated_at = now()
 where l.status = 'converted'
   and not exists (
     select 1 from member_accounts m join kit_payments k on k.user_id = m.user_id and k.status = 'captured'
      where m.username = l.mobile);

select public.sync_lead_conversions();

-- Every 5 minutes: sync conversions, and drop rate-limit rows older than 2 days.
select cron.unschedule(jobid) from cron.job where jobname in ('praani-sync-lead-conversions', 'praani-auth-rate-gc');
select cron.schedule('praani-sync-lead-conversions', '*/5 * * * *', $$select public.sync_lead_conversions()$$);
select cron.schedule('praani-auth-rate-gc', '17 3 * * *', $$delete from public.auth_rate_hits where created_at < now() - interval '2 days'$$);
