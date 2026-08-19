/** Inter — UI copy, labels, buttons (loaded in useCachedResources) */
export const HomeFonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semiBold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  extraBold: 'Inter_800ExtraBold',
} as const

/** Fraunces — display headings / titles only (not numerals) */
export const DisplayFonts = {
  regular: 'Fraunces_400Regular',
  medium: 'Fraunces_500Medium',
  semiBold: 'Fraunces_600SemiBold',
  bold: 'Fraunces_700Bold',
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
