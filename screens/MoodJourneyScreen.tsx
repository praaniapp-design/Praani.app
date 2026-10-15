import React, { useCallback, useMemo } from 'react'
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import type { StackNavigationProp } from '@react-navigation/stack'
import type { RouteProp } from '@react-navigation/native'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import { Icon } from '../components/ui/Icon'
import type { IconName } from '../components/ui/Icon'
import { HomeLeafButton } from '../components/home/studio/HomeLeafButton'
import { HomeFonts, DisplayFonts } from '../constants/HomeTypography'
import { HomeStudioTheme, PraaniTheme } from '../constants/HomeStudioTheme'
import { webMaxWidth } from '../constants/responsive'
import { getMoodFlowForPill } from '../data/moodFlows'
import { getMoodJourneyFeeling } from '../data/moodJourneyCatalog'
import { getTechniqueById } from '../data/breathingTechniques'
import { useAppDispatch } from '../hooks/useAppDispatch'
import { logDailyCheckin } from '../redux/moodSlice'
import type { MainStackParamList } from '../types'
import { moodPillToCheckin } from '../utils/homeMoodPills'
import type { HomeMoodPillId } from '../utils/homeMoodPills'
import { startResetFlow } from '../utils/resetFlowNavigation'
import { resolveResetId } from '../services/listen/listenEssentialsLoader'
import { goBackOrHome } from '../utils/navigateToMain'
import type { DailyRoutineStep } from '../data/resetProtocols'
import {
  requireBreathingTechnique,
  requireGuidedVideo,
  requireYogaCourse,
} from '../services/billing/requireMembershipAccess'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'MoodJourney'>
  route: RouteProp<MainStackParamList, 'MoodJourney'>
}

function resolvePillId(raw?: string): HomeMoodPillId {
  if (
    raw === 'calm' ||
    raw === 'tired' ||
    raw === 'anxious' ||
    raw === 'focused' ||
    raw === 'sleepy'
  ) {
    return raw
  }
  return 'calm'
}

function stepKind(step: DailyRoutineStep): { kind: string; icon: IconName } {
  switch (step.modality) {
    case 'breathe':
      return { kind: 'Breathe', icon: 'ellipse-outline' }
    case 'yoga':
      return { kind: 'Yoga', icon: 'body-outline' }
    case 'listen':
      return { kind: 'Reset', icon: 'play-circle-outline' }
    case 'walk':
      return { kind: 'Walk', icon: 'walk-outline' }
    case 'guided_video':
      return { kind: 'Video', icon: 'videocam-outline' }
    default:
      return { kind: 'Practice', icon: 'play-circle-outline' }
  }
}

function stepDisplayName(step: DailyRoutineStep): string {
  if (step.label) {
    return step.label
  }
  if (step.modality === 'breathe') {
    return getTechniqueById(step.techniqueId)?.name ?? 'Breathing'
  }
  if (step.modality === 'walk') {
    return `${step.targetMinutes}-minute walk`
  }
  return stepKind(step).kind
}

function navigateFirstStep(
  navigation: StackNavigationProp<MainStackParamList, 'MoodJourney'>,
  step: DailyRoutineStep
): void {
  switch (step.modality) {
    case 'breathe':
      if (!requireBreathingTechnique(step.techniqueId)) {
        return
      }
      navigation.navigate('BreathingSession', {
        techniqueId: step.techniqueId,
        durationSec: step.durationSec,
      })
      return
    case 'yoga':
      if (!requireYogaCourse(step.courseId)) {
        return
      }
      navigation.navigate('GuidedSession', { courseId: step.courseId })
      return
    case 'walk':
      navigation.navigate('WalkSession', { targetMinutes: step.targetMinutes })
      return
    case 'guided_video':
      if (!requireGuidedVideo(step.videoId)) {
        return
      }
      navigation.navigate('GuidedVideoPlayer', { videoId: step.videoId })
      return
    case 'listen': {
      const trackId = resolveResetId(step.soundTrackId)
      if (trackId) {
        navigation.navigate('MomentHome', { trackId })
      } else {
        navigation.navigate('ResetExplore')
      }
      return
    }
    default:
      navigation.navigate('ResetExplore')
  }
}

/**
 * Simple curated journey — one trainer path per feeling.
 * No multi-select, no fake minute math. Start full path or first session only.
 */
export function MoodJourneyScreen({ navigation, route }: Props): React.ReactElement {
  const dispatch = useAppDispatch()
  const pillId = resolvePillId(route.params?.pillId)
  const feeling = useMemo(() => getMoodJourneyFeeling(pillId), [pillId])
  const flow = useMemo(() => getMoodFlowForPill(pillId), [pillId])

  const pathLine = useMemo(
    () => flow.steps.map((s) => stepKind(s).kind).join('  →  '),
    [flow.steps]
  )

  const persist = useCallback(() => {
    const base = moodPillToCheckin(pillId)
    dispatch(
      logDailyCheckin({
        ...base,
        prescribedFlowId: flow.id,
      })
    )
  }, [dispatch, pillId, flow.id])

  const startFull = useCallback(() => {
    persist()
    startResetFlow(dispatch, navigation, flow.id, flow.steps)
  }, [persist, dispatch, navigation, flow])

  const startFirstOnly = useCallback(() => {
    const first = flow.steps[0]
    if (!first) {
      return
    }
    persist()
    navigateFirstStep(navigation, first)
  }, [persist, navigation, flow.steps])

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[PraaniTheme.canvas, '#0F1C17', PraaniTheme.canvas]}
        locations={[0, 0.4, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.topBar}>
          <HeaderBackButton onPress={() => goBackOrHome(navigation)} color={PraaniTheme.ink} />
        </View>

        <ScrollView
          contentContainerStyle={[styles.scroll, webMaxWidth()]}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.feeling}>{feeling.title}</Text>
          <Text style={styles.lead}>{feeling.intent}</Text>

          <View style={styles.heroCard}>
            <Text style={styles.heroEyebrow}>FOR YOU</Text>
            <Text style={styles.heroTitle}>{flow.title}</Text>
            <Text style={styles.heroPath}>{pathLine}</Text>
            <Text style={styles.heroSub}>{flow.subtitle}</Text>
          </View>

          <Text style={styles.sectionLabel}>Your path</Text>
          <View style={styles.pathList}>
            {flow.steps.map((step, index) => {
              const { kind, icon } = stepKind(step)
              const name = stepDisplayName(step)
              const isLast = index === flow.steps.length - 1
              return (
                <View key={`${flow.id}-${index}`} style={styles.pathRow}>
                  <View style={styles.pathLeft}>
                    <View style={styles.pathNum}>
                      <Text style={styles.pathNumText}>{index + 1}</Text>
                    </View>
                    {!isLast ? <View style={styles.pathLine} /> : null}
                  </View>
                  <View style={[styles.pathBody, isLast && styles.pathBodyLast]}>
                    <View style={styles.pathKindRow}>
                      <Icon name={icon} size={14} color={HomeStudioTheme.leaf} />
                      <Text style={styles.pathKind}>{kind}</Text>
                    </View>
                    <Text style={styles.pathName}>{name}</Text>
                  </View>
                </View>
              )
            })}
          </View>

          <View style={styles.ctaBlock}>
            <HomeLeafButton
              label="Start this path"
              onPress={startFull}
              accessibilityLabel={`Start ${flow.title}`}
              fullWidth
            />
            <TouchableOpacity
              onPress={startFirstOnly}
              style={styles.secondaryBtn}
              accessibilityRole="button"
              accessibilityLabel={`Start only ${stepDisplayName(flow.steps[0]!)}`}
            >
              <Text style={styles.secondaryText}>
                First step only · {stepDisplayName(flow.steps[0]!)}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: PraaniTheme.canvas },
  safe: { flex: 1 },
  topBar: {
    paddingHorizontal: 12,
    paddingTop: 4,
  },
  scroll: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  feeling: {
    fontFamily: DisplayFonts.bold,
    fontSize: 28,
    color: PraaniTheme.ink,
    letterSpacing: -0.5,
    marginTop: 8,
    lineHeight: 34,
  },
  lead: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: HomeStudioTheme.textSecondary,
    lineHeight: 22,
    marginTop: 8,
    marginBottom: 22,
  },
  heroCard: {
    borderRadius: 24,
    padding: 20,
    backgroundColor: HomeStudioTheme.accentWash,
    borderWidth: 1,
    borderColor: HomeStudioTheme.accentLine,
    marginBottom: 28,
  },
  heroEyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.4,
    color: HomeStudioTheme.leaf,
    marginBottom: 8,
  },
  heroTitle: {
    fontFamily: DisplayFonts.bold,
    fontSize: 26,
    color: PraaniTheme.ink,
    letterSpacing: -0.4,
    lineHeight: 32,
  },
  heroPath: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: HomeStudioTheme.forest,
    marginTop: 10,
    letterSpacing: 0.2,
  },
  heroSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HomeStudioTheme.textSecondary,
    marginTop: 6,
    lineHeight: 18,
  },
  sectionLabel: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: PraaniTheme.ink,
    marginBottom: 14,
  },
  pathList: {
    marginBottom: 28,
  },
  pathRow: {
    flexDirection: 'row',
    gap: 14,
  },
  pathLeft: {
    width: 28,
    alignItems: 'center',
  },
  pathNum: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: HomeStudioTheme.leaf,
  },
  pathNumText: {
    fontFamily: HomeFonts.bold,
    fontSize: 13,
    color: '#0B1411',
  },
  pathLine: {
    width: 2,
    flex: 1,
    minHeight: 20,
    backgroundColor: HomeStudioTheme.accentLine,
    marginVertical: 4,
  },
  pathBody: {
    flex: 1,
    paddingBottom: 18,
  },
  pathBodyLast: {
    paddingBottom: 0,
  },
  pathKindRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  pathKind: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: HomeStudioTheme.leaf,
    letterSpacing: 0.3,
  },
  pathName: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 17,
    color: PraaniTheme.ink,
    letterSpacing: -0.2,
  },
  ctaBlock: {
    gap: 4,
  },
  secondaryBtn: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  secondaryText: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HomeStudioTheme.textSecondary,
    textAlign: 'center',
  },
})

export default MoodJourneyScreen
