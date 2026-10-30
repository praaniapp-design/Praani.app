# TEST PRICES — preview only

Temporary catalog for publish mock journeys on `preview/content-v2`. Razorpay Test keys charge these amounts. Do not merge this to `main` until Bala says go live with real prices.

| Item | Charged now | Restore after journeys |
| --- | --- | --- |
| Membership, corporate and public | ₹2 (200 paise) | Corporate ₹1,999 (`MEMBERSHIP_CORPORATE_RUPEES = 1999`). Public ₹3,999 (`MEMBERSHIP_FULL_RUPEES = 3999`). |
| Wellness kit | ₹1 (100 paise) | `KIT_BASE_RUPEES = 2000` plus 18% GST (₹2,360 total). |

`KIT_BASE_RUPEES` is 0.85 for this window so 18% GST rounds to 15 paise and the kit total is exactly ₹1.

`create-razorpay-order` prices membership from `supabase/functions/_shared/pricing.ts`, which imports `constants/MembershipPricing.ts` and `constants/KitPricing.ts`. The kit total is `KIT_ORDER_PAISE` (100). Membership orders use `FULL_PAISE` and `CORPORATE_PAISE` (both 200).
