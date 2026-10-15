-- Earbuds claim: structured address, full fulfilment states, edit-before-pack rule.
-- Safe to re-run. Does not touch payments or invoices.

-- 1. Status set: pending -> packed -> shipped -> delivered (or cancelled).
alter table public.welcome_kit_claims drop constraint if exists headphone_claims_status_check;
alter table public.welcome_kit_claims drop constraint if exists welcome_kit_claims_status_check;
update public.welcome_kit_claims set status = 'shipped' where status = 'dispatched';
alter table public.welcome_kit_claims
  add constraint welcome_kit_claims_status_check
  check (status in ('pending', 'packed', 'shipped', 'delivered', 'cancelled'));

-- 2. Structured delivery address (branch_address stays as the printable label).
alter table public.welcome_kit_claims
  add column if not exists address_line1 text,
  add column if not exists address_line2 text,
  add column if not exists city text,
  add column if not exists state text,
  add column if not exists pincode text,
  add column if not exists packed_at timestamptz,
  add column if not exists shipped_at timestamptz,
  add column if not exists delivered_at timestamptz,
  add column if not exists courier text,
  add column if not exists tracking_ref text,
  add column if not exists edited_at timestamptz;

alter table public.welcome_kit_claims
  drop constraint if exists welcome_kit_claims_pincode_check;
alter table public.welcome_kit_claims
  add constraint welcome_kit_claims_pincode_check
  check (pincode is null or pincode ~ '^[1-9][0-9]{5}$');

-- 3. Stamp the time each step is reached, whoever updates the row (ops dashboard or SQL).
create or replace function public.welcome_kit_claims_stamp()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  if new.status = 'packed' and new.packed_at is null then new.packed_at := now(); end if;
  if new.status = 'shipped' and new.shipped_at is null then
    new.shipped_at := now();
    if new.packed_at is null then new.packed_at := now(); end if;
  end if;
  if new.status = 'delivered' and new.delivered_at is null then
    new.delivered_at := now();
    if new.shipped_at is null then new.shipped_at := now(); end if;
    if new.packed_at is null then new.packed_at := now(); end if;
  end if;
  return new;
end $$;

drop trigger if exists welcome_kit_claims_stamp on public.welcome_kit_claims;
create trigger welcome_kit_claims_stamp
  before update on public.welcome_kit_claims
  for each row execute function public.welcome_kit_claims_stamp();

-- 4. Members may read their own claim only. All writes go through edge functions
--    (submit-welcome-kit-claim, update-welcome-kit-claim) using the service role.
alter table public.welcome_kit_claims enable row level security;
drop policy if exists "headphone_claims_insert_own" on public.welcome_kit_claims;
drop policy if exists "welcome_kit_claims_insert_own" on public.welcome_kit_claims;
