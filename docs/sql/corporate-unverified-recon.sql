-- Ops reconciliation: corporate-priced payments without a verified work email.
-- Per product decision (pay-then-verify): headphones stay gated by
-- submit-headphone-claim; this query sizes revenue leakage for review.
--
-- Run in Supabase SQL editor (service role / dashboard).

select
  kp.id as payment_id,
  kp.user_id,
  kp.amount_paise,
  kp.plan,
  kp.status,
  kp.period_end,
  kp.created_at as paid_at,
  kp.invoice_number,
  ma.username as mobile,
  ma.full_name,
  ma.organization_name,
  ma.work_email,
  ma.work_email_verified_at,
  ma.member_type
from public.kit_payments kp
left join public.member_accounts ma on ma.user_id = kp.user_id
where kp.status = 'captured'
  and kp.plan = 'annual_corporate'
  and kp.amount_paise = 199900
  and (ma.work_email_verified_at is null)
order by kp.created_at desc;

-- Summary rollup
select
  count(*)::int as unverified_corporate_captures,
  coalesce(sum(kp.amount_paise), 0)::bigint as total_paise_collected,
  coalesce(sum(399900 - kp.amount_paise), 0)::bigint as estimated_discount_paise
from public.kit_payments kp
left join public.member_accounts ma on ma.user_id = kp.user_id
where kp.status = 'captured'
  and kp.plan = 'annual_corporate'
  and kp.amount_paise = 199900
  and (ma.work_email_verified_at is null);
