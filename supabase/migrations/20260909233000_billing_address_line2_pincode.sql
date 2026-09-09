-- Structured billing / receipt address fields for post-pay fulfillment.

alter table public.member_accounts
  add column if not exists billing_address_line2 text,
  add column if not exists billing_pincode text;

alter table public.kit_payments
  add column if not exists billing_address_line2 text,
  add column if not exists billing_pincode text;

comment on column public.member_accounts.billing_address_line2 is
  'Optional address line 2 for receipts and default headphone shipping.';
comment on column public.member_accounts.billing_pincode is
  '6-digit Indian PIN for receipts and default headphone shipping.';
