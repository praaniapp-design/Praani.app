import type { ImageSourcePropType } from 'react-native'
import { getYogaCourseCover } from './yoga-data'
import { getBundledEssentialsCatalog } from '../services/listen/listenEssentialsLoader'
import {
  resolveListenCoverUrl,
  resolveListenMediaUrl,
} from '../services/listen/resolveListenMediaUrl'
import type { DayPhase } from '../utils/homeTheme'
import { getDayPhase } from '../utils/homeTheme'
import type { MainStackParamList } from '../types'

export type FeaturedModality = 'yoga' | 'breathe' | 'meditate'

export type FeaturedSlot = {
  modality: FeaturedModality
  /** Hero title */
  title: string
  /** e.g. "8 min · breath · focus" */
  subtitle: string
  /** Small teal line above title */
  tagline: string
  courseId?: string
  techniqueId?: string
  durationSec?: number
  essentialsId?: string
}

export type WeeklyDayDef = {
  /** 0 = Monday … 6 = Sunday */
  weekdayIndex: number
  dayLabel: string
  shortLabel: string
  day: FeaturedSlot
  evening: FeaturedSlot
}

export type ResolvedFeaturedPractice = {
  weekdayIndex: number
  dayNumber: number
  dayLabel: string
  shortLabel: string
  modality: FeaturedModality
  title: string
  subtitle: string
  tagline: string
  eyebrow: string
  image: ImageSourcePropType
  route: keyof MainStackParamList
  params?: MainStackParamList[keyof MainStackParamList]
}

const IMG = {
  yoga: require('../assets/images/home/home-yoga-portrait.webp'),
  breathe: require('../assets/images/home/home-breathe-portrait.webp'),
  meditate: require('../assets/images/home/home-meditation-hero.webp'),
} as const

/**
 * Repeating Mon–Sun featured calendar.
 * Daytime = activate / focus. Evening+night = unwind / rest.
 * Modalities alternate so yoga, breathe, and meditate all get weekly touchpoints.
 */
export const WEEKLY_FEATURED: WeeklyDayDef[] = [
  {
    weekdayIndex: 0,
    dayLabel: 'Monday',
    shortLabel: 'M',
    day: {
      modality: 'yoga',
      title: 'Morning energy',
      subtitle: '8 min · yoga · wake the body',
      tagline: 'Start the week strong',
      courseId: 'energy-quick-8',
    },
    evening: {
      modality: 'yoga',
      title: 'Evening unwind',
      subtitle: '10 min · yoga · release the day',
      tagline: 'Close Monday gently',
      courseId: 'evening-unwind',
    },
  },
  {
    weekdayIndex: 1,
    dayLabel: 'Tuesday',
    shortLabel: 'T',
    day: {
      modality: 'breathe',
      title: 'Steady focus',
      subtitle: '2 min · breath · box breathing',
      tagline: 'Clear the midweek mind',
      techniqueId: 'box',
      durationSec: 120,
    },
    evening: {
      modality: 'breathe',
      title: 'Long exhale',
      subtitle: '2 min · breath · settle down',
      tagline: 'Let Tuesday go',
      techniqueId: 'long-exhale',
      durationSec: 120,
    },
  },
  {
    weekdayIndex: 2,
    dayLabel: 'Wednesday',
    shortLabel: 'W',
    day: {
      modality: 'yoga',
      title: 'Hip release',
      subtitle: '12 min · yoga · ease lower body',
      tagline: 'Midweek reset',
      courseId: 'hip-lunch-12',
    },
    evening: {
      modality: 'yoga',
      title: 'Bedtime yoga',
      subtitle: '10 min · yoga · prep for sleep',
      tagline: 'Wind down Wednesday',
      courseId: 'sleep-evening-10',
    },
  },
  {
    weekdayIndex: 3,
    dayLabel: 'Thursday',
    shortLabel: 'T',
    day: {
      modality: 'meditate',
      title: 'Breathing meditation',
      subtitle: '6 min · listen · guided calm',
      tagline: 'Stay centered',
      essentialsId: 'essential-breathing-6',
    },
    evening: {
      modality: 'meditate',
      title: 'Body scan',
      subtitle: '3 min · listen · settle in',
      tagline: 'Soft Thursday close',
      essentialsId: 'essential-body-scan-3',
    },
  },
  {
    weekdayIndex: 4,
    dayLabel: 'Friday',
    shortLabel: 'F',
    day: {
      modality: 'breathe',
      title: 'Calm the spike',
      subtitle: '1 min · breath · physiological sigh',
      tagline: 'Ease into the weekend',
      techniqueId: 'physiological-sigh',
      durationSec: 60,
    },
    evening: {
      modality: 'breathe',
      title: 'Deep calm',
      subtitle: '2 min · breath · slow rhythm',
      tagline: 'Friday exhale',
      techniqueId: 'deep-calm',
      durationSec: 120,
    },
  },
  {
    weekdayIndex: 5,
    dayLabel: 'Saturday',
    shortLabel: 'S',
    day: {
      modality: 'yoga',
      title: 'Morning flow',
      subtitle: '12 min · yoga · beginner-friendly',
      tagline: 'Weekend movement',
      courseId: 'morning-flow',
    },
    evening: {
      modality: 'yoga',
      title: 'Full unwind',
      subtitle: '10 min · yoga · hips and breath',
      tagline: 'Saturday soft landing',
      courseId: 'hip-opener',
    },
  },
  {
    weekdayIndex: 6,
    dayLabel: 'Sunday',
    shortLabel: 'S',
    day: {
      modality: 'meditate',
      title: 'Breathing meditation',
      subtitle: '6 min · listen · guided calm',
      tagline: 'Restore before the week',
      essentialsId: 'essential-breathing-6',
    },
    evening: {
      modality: 'meditate',
      title: 'Complete meditation',
      subtitle: '19 min · listen · full body awareness',
      tagline: 'Sunday night rest',
      essentialsId: 'essential-complete-19',
    },
  },
]

/** Monday = 0 … Sunday = 6 */
export function mondayBasedWeekdayIndex(date: Date = new Date()): number {
  return (date.getDay() + 6) % 7
}

function isEveningSlot(phase: DayPhase): boolean {
  return phase === 'evening' || phase === 'night'
}

function resolveImage(slot: FeaturedSlot): ImageSourcePropType {
  if (slot.modality === 'yoga' && slot.courseId) {
    return getYogaCourseCover(slot.courseId) ?? IMG.yoga
  }
  if (slot.modality === 'breathe') {
    return IMG.breathe
  }
  return IMG.meditate
}

function resolveNav(slot: FeaturedSlot): Pick<ResolvedFeaturedPractice, 'route' | 'params'> {
  if (slot.modality === 'yoga' && slot.courseId) {
    return { route: 'GuidedSession', params: { courseId: slot.courseId } }
  }
  if (slot.modality === 'breathe' && slot.techniqueId) {
    return {
      route: 'BreathingSession',
      params: { techniqueId: slot.techniqueId, durationSec: slot.durationSec ?? 120 },
    }
  }
  if (slot.modality === 'meditate' && slot.essentialsId) {
    const session = getBundledEssentialsCatalog().sessions.find((s) => s.id === slot.essentialsId)
    if (session) {
      const audioUrl = resolveListenMediaUrl(session.audioUrl)
      return {
        route: 'MeditoPlayer',
        params: {
          source: 'essentials',
          trackId: session.id,
          fileId: session.fileId,
          audioUrl,
          remoteAudioUrl: audioUrl,
          title: session.title,
          coverUrl: resolveListenCoverUrl(session.coverUrl) ?? '',
          guideName: session.guideName ?? undefined,
          hasBackgroundSound: session.hasBackgroundSound,
        },
      }
    }
    return { route: 'MeditoHome', params: undefined }
  }
  return { route: 'YogaHome', params: undefined }
}

export function resolveFeaturedPractice(
  date: Date = new Date(),
  phase: DayPhase = getDayPhase()
): ResolvedFeaturedPractice {
  const weekdayIndex = mondayBasedWeekdayIndex(date)
  const day = WEEKLY_FEATURED[weekdayIndex] ?? WEEKLY_FEATURED[0]
  const slot = isEveningSlot(phase) ? day.evening : day.day
  const nav = resolveNav(slot)
  const modalityLabel = slot.modality.toUpperCase()

  return {
    weekdayIndex,
    dayNumber: weekdayIndex + 1,
    dayLabel: day.dayLabel,
    shortLabel: day.shortLabel,
    modality: slot.modality,
    title: slot.title,
    subtitle: slot.subtitle,
    tagline: slot.tagline,
    eyebrow: `DAY ${weekdayIndex + 1} · ${modalityLabel}`,
    image: resolveImage(slot),
    route: nav.route,
    params: nav.params,
  }
}

/** Week strip helpers — Mon→Sun labels with today marked. */
export function weeklyFeaturedStrip(date: Date = new Date()): {
  shortLabel: string
  weekdayIndex: number
  isToday: boolean
  modality: FeaturedModality
}[] {
  const todayIdx = mondayBasedWeekdayIndex(date)
  return WEEKLY_FEATURED.map((d) => ({
    shortLabel: d.shortLabel,
    weekdayIndex: d.weekdayIndex,
    isToday: d.weekdayIndex === todayIdx,
    modality: d.day.modality,
  }))
}
