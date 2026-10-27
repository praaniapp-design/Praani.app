-- Invoice numbers by Indian financial year (PR/26-27/000001, max 16 chars) and
-- issue / email / generation records on each payment. Safe to re-run.
-- Numbers already issued (PRAANI-2026-000001 style) stay valid and are never changed.

create table if not exists public.invoice_counters_fy (
  fy text primary key,
  last_n int not null default 0
);
alter table public.invoice_counters_fy enable row level security;
revoke all on public.invoice_counters_fy from anon, authenticated;

alter table public.kit_payments
  add column if not exists invoice_issued_at timestamptz,
  add column if not exists invoice_emailed_at timestamptz,
  add column if not exists invoice_emailed_to text,
  add column if not exists invoice_generated_count int not null default 0,
  add column if not exists invoice_last_generated_at timestamptz,
  add column if not exists invoice_mode text
    check (invoice_mode is null or invoice_mode in ('receipt', 'tax_invoice'));

update public.kit_payments
  set invoice_issued_at = coalesce(updated_at, created_at)
  where invoice_number is not null and invoice_issued_at is null;

create or replace function public.allocate_invoice_number(p_payment_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_existing text;
  v_ist timestamp := (now() at time zone 'Asia/Kolkata');
  v_start int;
  v_fy text;
  v_next int;
  v_number text;
begin
  select invoice_number into v_existing from public.kit_payments where id = p_payment_id for update;
  if v_existing is not null and length(v_existing) > 0 then
    return v_existing;
  end if;

  v_start := case when extract(month from v_ist) >= 4
                  then extract(year from v_ist)::int
                  else extract(year from v_ist)::int - 1 end;
  v_fy := lpad((v_start % 100)::text, 2, '0') || '-' || lpad(((v_start + 1) % 100)::text, 2, '0');

  insert into public.invoice_counters_fy (fy, last_n) values (v_fy, 1)
  on conflict (fy) do update set last_n = public.invoice_counters_fy.last_n + 1
  returning last_n into v_next;

  v_number := 'PR/' || v_fy || '/' || lpad(v_next::text, 6, '0');

  update public.kit_payments
    set invoice_number = v_number, invoice_issued_at = now()
    where id = p_payment_id and (invoice_number is null or invoice_number = '');

  select invoice_number into v_existing from public.kit_payments where id = p_payment_id;
  return v_existing;
end;
$$;

revoke all on function public.allocate_invoice_number(uuid) from public;
grant execute on function public.allocate_invoice_number(uuid) to service_role;
