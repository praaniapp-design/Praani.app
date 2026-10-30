/**
 * Employee wellness kit pricing (INR).
 *
 * Live test amount on preview/content-v2.
 * KIT_BASE_RUPEES is 0.85 so 18% GST (15 paise, rounded) makes the charged
 * total ₹1 (100 paise). See docs/TEST-PRICES.md.
 */
export const KIT_BASE_RUPEES = 0.85
export const KIT_GST_RATE = 0.18
export const KIT_BASE_PAISE = Math.round(KIT_BASE_RUPEES * 100)
export const KIT_GST_PAISE = Math.round(KIT_BASE_PAISE * KIT_GST_RATE)
export const KIT_TOTAL_PAISE = KIT_BASE_PAISE + KIT_GST_PAISE
export const KIT_TOTAL_RUPEES = KIT_TOTAL_PAISE / 100

export const KIT_PRODUCT_NAME = 'Wellness kit + Bluetooth headphones'
export const KIT_CURRENCY = 'INR'
