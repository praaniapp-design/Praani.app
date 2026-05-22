import type { ComponentProps } from 'react'
import { Ionicons } from '@expo/vector-icons'

type IoniconName = ComponentProps<typeof Ionicons>['name']

/** Map Medito CMS icon keys to Ionicons (Medito Flutter app uses custom SVG assets). */
const MEDITO_ICON_IONICONS: Record<string, IoniconName> = {
  solidRoundedSun01: 'sunny-outline',
  solidRoundedDownloadSquare02: 'download-outline',
  solidRoundedTime01: 'timer-outline',
  solidRoundedSleeping: 'moon-outline',
  solidRoundedMedal06: 'medal-outline',
  solidRoundedHealtcare: 'heart-outline',
  solidRoundedStar: 'star-outline',
  solidRoundedBook02: 'book-outline',
  solidRoundedFire: 'flame-outline',
  solidRoundedCalendar01: 'calendar-outline',
  solidRoundedPlayCircle: 'play-circle-outline',
  solidRoundedHourglass: 'hourglass-outline',
  solidRoundedHome01: 'home-outline',
  solidRoundedSearch01: 'search-outline',
  solidRoundedSettings01: 'settings-outline',
  solidRoundedQuestion: 'help-circle-outline',
  duohome: 'home-outline',
  filledhome: 'home',
  duoSearch: 'search-outline',
  filledSearch: 'search',
}

export function meditoShortcutIconName(icon: string | null | undefined): IoniconName {
  if (!icon) return 'ellipse-outline'
  if (MEDITO_ICON_IONICONS[icon]) return MEDITO_ICON_IONICONS[icon]
  if (/^solid|^(duo|filled|stroke|twotone)/i.test(icon)) return 'apps-outline'
  return 'ellipse-outline'
}
