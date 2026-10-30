/**
 * Employee wellness kit pricing (INR).
 *
 * TEST PRICES — preview publish mock journeys only.
 * KIT_BASE_RUPEES is 0.85 so 18% GST (15 paise, rounded) makes the charged
 * total ₹1 (100 paise). Restore KIT_BASE_RUPEES = 2000 (total ₹2,360) after
 * journeys. Do not merge to main until Bala says go live with real prices.
 * See docs/TEST-PRICES.md.
 */
export const KIT_BASE_RUPEES = 0.85
export const KIT_GST_RATE = 0.18
export const KIT_BASE_PAISE = Math.round(KIT_BASE_RUPEES * 100)
export const KIT_GST_PAISE = Math.round(KIT_BASE_PAISE * KIT_GST_RATE)
export const KIT_TOTAL_PAISE = KIT_BASE_PAISE + KIT_GST_PAISE
export const KIT_TOTAL_RUPEES = KIT_TOTAL_PAISE / 100

export const KIT_PRODUCT_NAME = 'Wellness kit + Bluetooth headphones'
export const KIT_CURRENCY = 'INR'
