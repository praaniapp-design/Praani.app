import React from 'react'
import { Animated, Platform, StyleSheet, View } from 'react-native'
import { RouteProp } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'
import { POSE_MAP, getNeighbors } from '../data/yoga-data'
import { PoseIllustration } from '../components/yoga/PoseIllustration'
import { Button, PressScale, Screen, Text, useEntrance } from '../components/ds'
import Theme from '../constants/theme'
import type { MainStackParamList } from '../types'
import { goBackOrHome } from '../utils/navigateToMain'

const C = Theme.color

type Props = {
  route: RouteProp<MainStackParamList, 'PoseDetail'>
  navigation: StackNavigationProp<MainStackParamList, 'PoseDetail'>
}

function Chip({ label, onPress }: { label: string; onPress?: () => void }) {
  const inner = (
    <Text variant="body" tone={onPress ? 'accent' : 'secondary'} style={s.chipT}>
      {label}
    </Text>
  )
  return onPress ? (
    <PressScale onPress={onPress} accessibilityLabel={label} style={s.chip}>
      {inner}
    </PressScale>
  ) : (
    <View style={s.chip}>{inner}</View>
  )
}

export const PoseDetailScreen: React.FC<Props> = ({ route, navigation }) => {
  const pose = route.params?.poseSlug ? POSE_MAP[route.params.poseSlug] : undefined
  const e0 = useEntrance(0)
  const e1 = useEntrance(1)
  const e2 = useEntrance(2)
  const back = (
    <PressScale onPress={() => goBackOrHome(navigation)} accessibilityLabel="Back" style={s.back}>
      <Text variant="body">‹</Text>
    </PressScale>
  )
  if (!pose) {
    return (
      <Screen>
        {back}
        <Text variant="title" style={{ marginTop: 24 }}>
          Pose not found
        </Text>
        <Button
          kind="secondary"
          label="Go back"
          onPress={() => goBackOrHome(navigation)}
          style={{ marginTop: 24 }}
        />
      </Screen>
    )
  }
  const all = getNeighbors(pose.slug)
  const neighbors = all.filter((n) => !n.is_transition).slice(0, 8)
  const transitions = all.filter((n) => n.is_transition).slice(0, 4)
  const go = (slug: string) => navigation.push('PoseDetail', { poseSlug: slug })
  return (
    <Screen>
      {back}
      <Animated.View style={[s.hero, e0]}>
        <View style={s.heroImgWrap}>
          <PoseIllustration poseSlug={pose.slug} style={s.heroImg} />
        </View>
      </Animated.View>
      <Animated.View style={e1}>
        <Text variant="eyebrow" tone="accent" style={s.eyebrow}>
          {pose.difficulty_level.toUpperCase()} · {pose.category_label.toUpperCase()}
        </Text>
        <Text variant="display" style={s.title}>
          {pose.english_name}
        </Text>
        <Text variant="body" tone="secondary" style={s.body}>
          {pose.pose_description}
        </Text>
      </Animated.View>
      <Animated.View style={e2}>
        {pose.pose_benefits ? (
          <>
            <Text variant="eyebrow" tone="secondary" style={s.section}>
              BENEFITS
            </Text>
            <Text variant="body" style={s.body}>
              {pose.pose_benefits}
            </Text>
          </>
        ) : null}
        {pose.instructions.length > 1 && (
          <>
            <Text variant="eyebrow" tone="secondary" style={s.section}>
              STEPS
            </Text>
            {pose.instructions.map((step, i) => (
              <View key={i} style={s.stepRow}>
                <Text variant="body" tone="accent" style={s.stepN}>
                  {i + 1}
                </Text>
                <Text variant="body" tone="secondary" style={s.stepT}>
                  {step}
                </Text>
              </View>
            ))}
          </>
        )}
        {transitions.length > 0 && (
          <>
            <Text variant="eyebrow" tone="secondary" style={s.section}>
              TRANSITIONS
            </Text>
            <View style={s.wrap}>
              {transitions.map((n) => (
                <Chip key={n.slug} label={n.english_name} onPress={() => go(n.slug)} />
              ))}
            </View>
          </>
        )}
        {neighbors.length > 0 && (
          <>
            <Text variant="eyebrow" tone="secondary" style={s.section}>
              RELATED POSES
            </Text>
            <View style={s.wrap}>
              {neighbors.map((n) => (
                <Chip key={n.slug} label={n.english_name} onPress={() => go(n.slug)} />
              ))}
            </View>
          </>
        )}
      </Animated.View>
    </Screen>
  )
}

const s = StyleSheet.create({
  back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginLeft: -12 },
  hero: { alignItems: 'center', marginTop: 8, marginBottom: 24 },
  heroImgWrap: {
    width: 232,
    height: 232,
    borderRadius: 116,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.hairline,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  heroImg: {
    width: 176,
    height: 176,
    ...(Platform.OS === 'web'
      ? ({
          filter: 'grayscale(1) sepia(0.35) hue-rotate(75deg) saturate(1.4) brightness(1.15)',
        } as object)
      : null),
  },
  eyebrow: { textAlign: 'center' },
  title: { textAlign: 'center', marginTop: 8 },
  body: { marginTop: 12 },
  section: { marginTop: 32, marginBottom: 8 },
  stepRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  stepN: { width: 20 },
  stepT: { flex: 1 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 22,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipT: { fontSize: 14 },
})
