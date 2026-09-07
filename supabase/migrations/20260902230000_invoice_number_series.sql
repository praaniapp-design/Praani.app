-- Sequential invoice numbers: PRAANI-YYYY-000001

create table if not exists public.invoice_counters (
  year int primary key,
  last_n int not null default 0
);

alter table public.kit_payments
  add column if not exists invoice_number text;

create unique index if not exists kit_payments_invoice_number_uidx
  on public.kit_payments (invoice_number)
  where invoice_number is not null;

create or replace function public.allocate_invoice_number(p_payment_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_existing text;
  v_year int := extract(year from (now() at time zone 'Asia/Kolkata'))::int;
  v_next int;
  v_number text;
begin
  select invoice_number into v_existing
  from public.kit_payments
  where id = p_payment_id;

  if v_existing is not null and length(v_existing) > 0 then
    return v_existing;
  end if;

  insert into public.invoice_counters (year, last_n)
  values (v_year, 1)
  on conflict (year) do update
    set last_n = public.invoice_counters.last_n + 1
  returning last_n into v_next;

  v_number := 'PRAANI-' || v_year::text || '-' || lpad(v_next::text, 6, '0');

  update public.kit_payments
  set invoice_number = v_number
  where id = p_payment_id
    and (invoice_number is null or invoice_number = '');

  select invoice_number into v_existing
  from public.kit_payments
  where id = p_payment_id;

  return v_existing;
end;
$$;

revoke all on function public.allocate_invoice_number(uuid) from public;
grant execute on function public.allocate_invoice_number(uuid) to service_role;
