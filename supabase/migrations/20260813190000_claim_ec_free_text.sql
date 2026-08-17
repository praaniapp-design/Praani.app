-- Employee number on headphone claims is free text, not a unique verified code.
alter table public.headphone_claims drop constraint if exists headphone_claims_ec_no_key;
