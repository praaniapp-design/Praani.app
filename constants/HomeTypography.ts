/** Plus Jakarta Sans — UI copy, labels, buttons (loaded in useCachedResources) */
export const HomeFonts = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semiBold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extraBold: 'PlusJakartaSans_800ExtraBold',
} as const

/** Cormorant Garamond — display headings / titles only (not numerals) */
export const DisplayFonts = {
  regular: 'CormorantGaramond_400Regular',
  medium: 'CormorantGaramond_500Medium',
  semiBold: 'CormorantGaramond_600SemiBold',
  bold: 'CormorantGaramond_700Bold',
} as const

/**
 * Clear sans numerals for timers, streaks, stats, and metric digits.
 * Plus Jakarta — normal 1/2/3 (not serif / roman “I”).
 */
export const NumericFonts = {
  regular: HomeFonts.regular,
  medium: HomeFonts.medium,
  semiBold: HomeFonts.semiBold,
  bold: HomeFonts.bold,
  extraBold: HomeFonts.extraBold,
} as const
