/** Inter — UI copy, labels, buttons (loaded in useCachedResources) */
export const HomeFonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semiBold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  extraBold: 'Inter_800ExtraBold',
} as const

/** Fraunces — display headings / titles / Moment lines */
export const DisplayFonts = {
  regular: 'Fraunces_400Regular',
  italic: 'Fraunces_400Regular_Italic',
  medium: 'Fraunces_500Medium',
  semiBold: 'Fraunces_600SemiBold',
  bold: 'Fraunces_700Bold',
} as const

/**
 * Clear sans numerals for timers, streaks, stats, and metric digits.
 * Inter — normal 1/2/3 (not serif / roman “I”).
 */
export const NumericFonts = {
  regular: HomeFonts.regular,
  medium: HomeFonts.medium,
  semiBold: HomeFonts.semiBold,
  bold: HomeFonts.bold,
  extraBold: HomeFonts.extraBold,
} as const

/** Screen titles — Fraunces, one size. (Shared — leave weight for non-Home screens.) */
export const ScreenTitle = {
  fontFamily: DisplayFonts.regular,
  fontSize: 34,
  lineHeight: 40,
  letterSpacing: -0.6,
} as const

/** Home section titles under Moment — Fraunces regular, not heavy bold. */
export const HomeSectionTitle = {
  fontFamily: DisplayFonts.regular,
  fontSize: 22,
  lineHeight: 28,
  letterSpacing: -0.35,
} as const

/** Soft italic rail / whisper titles. */
export const HomeRailTitle = {
  fontFamily: DisplayFonts.italic,
  fontSize: 18,
  lineHeight: 24,
  letterSpacing: -0.15,
  fontStyle: 'italic' as const,
} as const

/** Small caps labels — one size and tracking. */
export const EyebrowType = {
  fontFamily: HomeFonts.bold,
  fontSize: 11,
  letterSpacing: 1.4,
  textTransform: 'uppercase' as const,
}
