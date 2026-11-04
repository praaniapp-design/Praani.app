-- Non-sequential receipt numbers: PRN-YYMM-XXXXXX (YYMM in IST, 6 random
-- Crockford base32 chars, no I/L/O/U). Subscriber counts can no longer be
-- inferred. These are payment receipts, not GST tax invoices, so the gapless
-- consecutive series rule (CGST Rule 46) does not apply. If Praani registers
-- for GST and issues tax invoices, add a separate consecutive invoice series.
-- Generated once server-side (at capture / first receipt) and stored. Safe to re-run.

alter table public.kit_payments add column if not exists invoice_number_legacy text;

create or replace function public.random_receipt_number(p_at timestamptz default now())
returns text
language plpgsql
volatile
set search_path = public, extensions
as $$
declare
  v_alpha constant text := '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  v_bytes bytea := gen_random_bytes(6);
  v_code text := '';
  i int;
begin
  for i in 0..5 loop
    v_code := v_code || substr(v_alpha, (get_byte(v_bytes, i) % 32) + 1, 1);
  end loop;
  return 'PRN-' || to_char(p_at at time zone 'Asia/Kolkata', 'YYMM') || '-' || v_code;
end;
$$;
revoke all on function public.random_receipt_number(timestamptz) from public;

create or replace function public.allocate_invoice_number(p_payment_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_existing text;
  v_number text;
  v_try int := 0;
begin
  select invoice_number into v_existing from public.kit_payments where id = p_payment_id for update;
  if v_existing is not null and length(v_existing) > 0 then
    return v_existing;
  end if;
  loop
    v_try := v_try + 1;
    v_number := public.random_receipt_number(now());
    begin
      update public.kit_payments
        set invoice_number = v_number, invoice_issued_at = coalesce(invoice_issued_at, now())
        where id = p_payment_id and (invoice_number is null or invoice_number = '');
      exit;
    exception when unique_violation then
      if v_try >= 5 then raise; end if;
    end;
  end loop;
  select invoice_number into v_existing from public.kit_payments where id = p_payment_id;
  return v_existing;
end;
$$;
revoke all on function public.allocate_invoice_number(uuid) from public;
grant execute on function public.allocate_invoice_number(uuid) to service_role;

-- Re-number existing receipts (only a handful were issued); keep the old number for audit.
-- YYMM comes from the original payment time.
do $$
declare r record;
begin
  for r in select id, invoice_number, created_at from public.kit_payments
           where invoice_number is not null and invoice_number not like 'PRN-%' loop
    update public.kit_payments
      set invoice_number_legacy = coalesce(invoice_number_legacy, r.invoice_number),
          invoice_number = public.random_receipt_number(r.created_at)
      where id = r.id;
  end loop;
end $$;

create unique index if not exists kit_payments_invoice_number_key
  on public.kit_payments (invoice_number) where invoice_number is not null;
