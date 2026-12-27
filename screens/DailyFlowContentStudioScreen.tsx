import React, { useCallback } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import type { StackNavigationProp } from '@react-navigation/stack'
import type { RouteProp } from '@react-navigation/native'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import { BreatheStudio } from '../components/dailyFlow/studio/BreatheStudio'
import { YogaStudio } from '../components/dailyFlow/studio/YogaStudio'
import { MeditateStudio } from '../components/dailyFlow/studio/MeditateStudio'
import { WalkStudio } from '../components/dailyFlow/studio/WalkStudio'
import { GuidedVideoStudio } from '../components/dailyFlow/studio/GuidedVideoStudio'
import { DisplayFonts, HomeFonts } from '../constants/HomeTypography'
import { HomeStudioTheme, PraaniTheme } from '../constants/HomeStudioTheme'
import { webMaxWidth } from '../constants/responsive'
import type { DailyRoutineStep } from '../data/resetProtocols'
import type { MainStackParamList } from '../types'
import { publishDailyFlowPick } from '../utils/dailyFlowPickBridge'
import { modalityLabel } from '../utils/dailyFlowTotals'
import { goBackOrHome } from '../utils/navigateToMain'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'DailyFlowContentStudio'>
  route: RouteProp<MainStackParamList, 'DailyFlowContentStudio'>
}

function studioTitle(modality: DailyRoutineStep['modality'], editing: boolean): string {
  const kind = modalityLabel(modality)
  return editing ? `Change ${kind.toLowerCase()}` : `Choose ${kind.toLowerCase()}`
}

export function DailyFlowContentStudioScreen({ navigation, route }: Props): React.ReactElement {
  const modality = route.params?.modality
  const editIndex = route.params?.editIndex
  const seedStep = route.params?.seedStep
  const editing = editIndex != null
  const seed = seedStep

  const onConfirm = useCallback(
    (step: DailyRoutineStep) => {
      publishDailyFlowPick(step, editIndex ?? null)
      navigation.goBack()
    },
    [editIndex, navigation]
  )

  if (!modality) {
    return (
      <View style={styles.root}>
        <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
          <View style={styles.topBar}>
            <HeaderBackButton
              onPress={() => goBackOrHome(navigation as never)}
              color={PraaniTheme.ink}
            />
          </View>
          <View style={styles.missingWrap}>
            <Text style={styles.title}>Choose a modality</Text>
            <Text style={styles.lead}>
              Open this studio from Daily Flow composer and pick breathe, yoga, listen, or walk.
            </Text>
          </View>
        </SafeAreaView>
      </View>
    )
  }

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[PraaniTheme.canvas, '#EDF2ED', PraaniTheme.canvas]}
        locations={[0, 0.4, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.topBar}>
          <HeaderBackButton
            onPress={() => goBackOrHome(navigation as never)}
            color={PraaniTheme.ink}
          />
        </View>
        <ScrollView
          contentContainerStyle={[styles.scroll, webMaxWidth()]}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.title}>{studioTitle(modality, editing)}</Text>
          <Text style={styles.lead}>
            Filter what you need, then pick one session for your path.
          </Text>

          {modality === 'breathe' ? (
            <BreatheStudio
              initialTechniqueId={seed?.modality === 'breathe' ? seed.techniqueId : undefined}
              initialDurationSec={seed?.modality === 'breathe' ? seed.durationSec : 120}
              onConfirm={onConfirm}
            />
          ) : null}
          {modality === 'yoga' ? (
            <YogaStudio
              initialCourseId={seed?.modality === 'yoga' ? seed.courseId : undefined}
              onConfirm={onConfirm}
            />
          ) : null}
          {modality === 'listen' ? (
            <MeditateStudio
              initialTrackId={seed?.modality === 'listen' ? seed.soundTrackId : undefined}
              onConfirm={onConfirm}
            />
          ) : null}
          {modality === 'walk' ? (
            <WalkStudio
              initialMinutes={seed?.modality === 'walk' ? seed.targetMinutes : undefined}
              onConfirm={onConfirm}
            />
          ) : null}
          {modality === 'guided_video' ? (
            <GuidedVideoStudio
              initialVideoId={seed?.modality === 'guided_video' ? seed.videoId : undefined}
              onConfirm={onConfirm}
            />
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: PraaniTheme.canvas },
  safe: { flex: 1 },
  topBar: { paddingHorizontal: 12, paddingTop: 4 },
  scroll: { paddingHorizontal: 20, paddingBottom: 48 },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 28,
    color: PraaniTheme.ink,
    letterSpacing: -0.5,
    marginTop: 8,
  },
  lead: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: HomeStudioTheme.textSecondary,
    lineHeight: 22,
    marginTop: 8,
    marginBottom: 20,
  },
  missingWrap: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
})

export default DailyFlowContentStudioScreen
