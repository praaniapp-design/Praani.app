-- Wave 0: lock down invoice sequence + practice aggregate views.
-- Verified live 2026-09-08: anon key could SELECT invoice_counters (returned rows).
-- Views returned 200 to anon — revoke API access; ops use service role / SQL editor.

-- Invoice counter: deny all for anon/authenticated (service_role bypasses RLS).
alter table public.invoice_counters enable row level security;

revoke all on public.invoice_counters from anon, authenticated;

-- Practice rollup views: do not expose cross-user aggregates via PostgREST.
revoke all on public.v_practice_weekly from anon, authenticated;
revoke all on public.v_practice_monthly from anon, authenticated;

-- Prefer invoker security so any future grants still respect underlying RLS.
do $$
begin
  execute 'alter view public.v_practice_weekly set (security_invoker = true)';
  execute 'alter view public.v_practice_monthly set (security_invoker = true)';
exception
  when others then
    -- Older Postgres without security_invoker: revoke above is sufficient.
    raise notice 'security_invoker not applied: %', sqlerrm;
end $$;
