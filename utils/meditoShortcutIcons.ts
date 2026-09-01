import type { IconName } from '../components/ui/Icon'

/** Map Listen CMS icon keys to shared app icons. */
const MEDITO_ICON_MAP: Record<string, IconName> = {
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

export function meditoShortcutIconName(icon: string | null | undefined): IconName {
  if (!icon) {
    return 'ellipse-outline'
  }
  if (MEDITO_ICON_MAP[icon]) {
    return MEDITO_ICON_MAP[icon]
  }
  if (/^solid|^(duo|filled|stroke|twotone)/i.test(icon)) {
    return 'apps-outline'
  }
  return 'ellipse-outline'
}
