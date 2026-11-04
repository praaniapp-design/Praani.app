# Live test amounts — preview

Catalog charged on `preview/content-v2`. Razorpay charges these amounts.

| Item | Charged now |
| --- | --- |
| Membership, corporate | ₹1 (100 paise). `MEMBERSHIP_CORPORATE_RUPEES = 1`. |
| Membership, public | ₹2 (200 paise). `MEMBERSHIP_FULL_RUPEES = 2`. |
| Wellness kit | ₹1 (100 paise). `KIT_BASE_RUPEES = 0.85` plus 18% GST. |

`KIT_BASE_RUPEES` stays 0.85 so 18% GST rounds to 15 paise and the kit total is exactly ₹1.

`create-razorpay-order` prices membership from `supabase/functions/_shared/pricing.ts`, which imports `constants/MembershipPricing.ts` and `constants/KitPricing.ts`. The kit total is `KIT_ORDER_PAISE` (100). Membership orders use `CORPORATE_PAISE` (100) and `FULL_PAISE` (200).

## 2026-11-04: real prices live
Corporate ₹1,999 (199900 paise), others ₹3,999 (399900 paise). Kit catalog still 85p+GST=₹1 but is not charged anywhere (earbuds are free with the corporate plan).

## 2026-11-04: kit price removed
Earbuds are bundled with the corporate plan only. constants/KitPricing.ts and KIT_ORDER_PAISE removed; no standalone kit purchase exists.
