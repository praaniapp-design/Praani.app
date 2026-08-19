import * as Haptics from 'expo-haptics'
import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import { Image, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import type { ImageSourcePropType } from 'react-native'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import type { DailyRoutineStep } from '../../data/resetProtocols'
import { getYogaCourseById } from '../../data/yoga-data'
import { getTechniqueByIdRaw } from '../../data/breathingTechniques'
import { getBundledEssentialsCatalog } from '../../services/listen/listenEssentialsLoader'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'
import type { DayPhase } from '../../utils/homeTheme'
import { Icon } from '../ui/Icon'
import type { IconName } from '../ui/Icon'

const PHASE_IMAGES: Record<DayPhase, ImageSourcePropType> = {
  morning: require('../../assets/images/yoga/courses/morning-flow.webp'),
  afternoon: require('../../assets/images/yoga/courses/lunch-standing-10.webp'),
  evening: require('../../assets/images/yoga/courses/calm-evening-12.webp'),
  night: require('../../assets/images/yoga/courses/sleep-deep-15.webp'),
}

const PHASE_EYEBROW: Record<DayPhase, string> = {
  morning: 'YOUR MORNING RITUAL',
  afternoon: 'YOUR AFTERNOON RESET',
  evening: 'YOUR EVENING RITUAL',
  night: 'YOUR NIGHT WIND-DOWN',
}

const MODALITY_ICON: Record<DailyRoutineStep['modality'], IconName> = {
  breathe: 'ellipse-outline',
  yoga: 'body-outline',
  walk: 'walk-outline',
  listen: 'headset-outline',
  guided_video: 'videocam-outline',
}

const MODALITY_LABEL: Record<DailyRoutineStep['modality'], string> = {
  breathe: 'Breathe',
  yoga: 'Yoga',
  walk: 'Walk',
  listen: 'Meditate',
  guided_video: 'Workout',
}

function stepMinutes(step: DailyRoutineStep): number {
  if (step.modality === 'breathe') {
    const sec = step.durationSec ?? getTechniqueByIdRaw(step.techniqueId)?.defaultDurationSec ?? 120
    return Math.max(1, Math.round(sec / 60))
  }
  if (step.modality === 'yoga') {
    return getYogaCourseById(step.courseId)?.duration_minutes ?? 10
  }
  if (step.modality === 'walk') {
    return step.targetMinutes
  }
  if (step.modality === 'guided_video') {
    return step.durationMin ?? 20
  }
  const ms = getBundledEssentialsCatalog().sessions.find(
    (t) => t.id === step.soundTrackId
  )?.durationMs
  return Math.max(1, Math.round((ms ?? 5 * 60000) / 60000))
}

type Props = {
  phase: DayPhase
  title: string
  steps: DailyRoutineStep[]
  onStart: () => void
  onCustomize: () => void
  doneToday?: boolean
}

/**
 * The home hero: today's full ritual — breathe → yoga → meditate —
 * tuned to the time of day, started with a single tap.
 */
export function HomeRitualHero({
  phase,
  title,
  steps,
  onStart,
  onCustomize,
  doneToday = false,
}: Props): React.ReactElement {
  const totalMin = steps.reduce((sum, s) => sum + stepMinutes(s), 0)

  const press = () => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    }
    onStart()
  }

  return (
    <View style={styles.card}>
      <Image source={PHASE_IMAGES[phase]} style={styles.image} resizeMode="cover" />
      <LinearGradient
        colors={['rgba(10,11,20,0.15)', 'rgba(10,11,20,0.62)', 'rgba(10,11,20,0.95)']}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text style={styles.eyebrow}>{PHASE_EYEBROW[phase]}</Text>
          {doneToday ? (
            <View style={styles.doneChip}>
              <Icon name="checkmark" size={11} color="#0A0B14" />
              <Text style={styles.doneChipText}>Done today</Text>
            </View>
          ) : null}
        </View>

        <View>
          <Text style={styles.title}>{title}</Text>

          <View style={styles.chain}>
            {steps.map((step, i) => (
              <React.Fragment key={`${step.modality}-${i}`}>
                {i > 0 ? (
                  <Icon
                    name="chevron-forward"
                    size={13}
                    color="rgba(255,255,255,0.45)"
                    style={styles.chainArrow}
                  />
                ) : null}
                <View style={styles.chainStep}>
                  <View style={styles.chainIcon}>
                    <Icon
                      name={MODALITY_ICON[step.modality]}
                      size={14}
                      color={HomeStudioTheme.leaf}
                    />
                  </View>
                  <Text style={styles.chainLabel}>{MODALITY_LABEL[step.modality]}</Text>
                  <Text style={styles.chainMin}>{stepMinutes(step)}m</Text>
                </View>
              </React.Fragment>
            ))}
          </View>

          <View style={styles.bottomRow}>
            <TouchableOpacity
              style={styles.startBtn}
              onPress={press}
              activeOpacity={0.9}
              accessibilityRole="button"
              accessibilityLabel={`Start ${title}, about ${totalMin} minutes`}
            >
              <Icon name="play" size={15} color="#0A0B14" />
              <Text style={styles.startText}>Start · {totalMin} min</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onCustomize}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel="Customize today's ritual"
            >
              <Text style={styles.customize}>Customize</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    marginTop: 16,
    marginBottom: 16,
    height: 264,
    borderRadius: 28,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  image: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  eyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.6,
    color: HomeStudioTheme.leaf,
  },
  doneChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: HomeStudioTheme.leaf,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  doneChipText: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    color: '#0A0B14',
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 28,
    color: '#FFFFFF',
    letterSpacing: -0.4,
    lineHeight: 32,
  },
  chain: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    flexWrap: 'wrap',
    rowGap: 6,
  },
  chainArrow: { marginHorizontal: 4 },
  chainStep: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  chainIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: HomeStudioTheme.accentWash,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chainLabel: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: '#FFFFFF',
  },
  chainMin: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    color: 'rgba(255,255,255,0.65)',
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  startBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  startText: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    color: '#0A0B14',
  },
  customize: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: 'rgba(255,255,255,0.75)',
  },
})
