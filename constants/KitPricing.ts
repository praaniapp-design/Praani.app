/** Employee wellness kit pricing (INR). */
export const KIT_BASE_RUPEES = 2000
export const KIT_GST_RATE = 0.18
export const KIT_BASE_PAISE = KIT_BASE_RUPEES * 100
export const KIT_GST_PAISE = Math.round(KIT_BASE_PAISE * KIT_GST_RATE)
export const KIT_TOTAL_PAISE = KIT_BASE_PAISE + KIT_GST_PAISE
export const KIT_TOTAL_RUPEES = KIT_TOTAL_PAISE / 100

export const KIT_PRODUCT_NAME = 'Wellness kit + Bluetooth headphones'
export const KIT_CURRENCY = 'INR'
