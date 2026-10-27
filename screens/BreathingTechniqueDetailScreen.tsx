import React, { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { RouteProp } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'
import { BreatheSessionDurationPicker } from '../components/breathing/BreatheSessionDurationPicker'
import { Button, PressScale, Screen, Sphere, Text, useEntrance } from '../components/ds'
import { Icon } from '../components/ui/Icon'
import Theme from '../constants/theme'
import {
  getTechniqueById,
  LEVEL_LABELS,
  techniqueToFavoritePayload,
} from '../data/breathingTechniques'
import { useBreatheFavorites } from '../hooks/useBreatheFavorites'
import { useContentAccess } from '../hooks/useContentAccess'
import type { MainStackParamList } from '../types'
import { goBackOrHome } from '../utils/navigateToMain'
import { Animated } from 'react-native'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'BreathingTechniqueDetail'>
  route: RouteProp<MainStackParamList, 'BreathingTechniqueDetail'>
}

const DEFAULT_LABELS = ['Inhale', 'Hold', 'Exhale', 'Hold']

/** Technique detail: one sphere, the name, the rhythm in four numbers, one Begin. */
export default function BreathingTechniqueDetailScreen({ navigation, route }: Props) {
  const technique = getTechniqueById(route.params?.techniqueId ?? '')
  const { tryBreathingTechnique, canStartBreathing } = useContentAccess()
  const { isFavorite, toggle } = useBreatheFavorites()
  const [durationSec, setDurationSec] = useState(technique?.defaultDurationSec ?? 120)
  const a1 = useEntrance(1)
  const a2 = useEntrance(2)
  const a3 = useEntrance(3)

  const back = (
    <PressScale onPress={() => goBackOrHome(navigation)} accessibilityLabel="Back" style={s.icon}>
      <Icon name="chevron-back" size={24} color={Theme.color.textPrimary} />
    </PressScale>
  )

  if (!technique) {
    return (
      <Screen>
        {back}
        <Text variant="title" style={s.gap}>
          Technique not found
        </Text>
      </Screen>
    )
  }

  const locked = !canStartBreathing(technique.id)
  const fav = isFavorite(technique.id)
  const steps = technique.steps.map((ms, i) => ({
    label: technique.stepLabels?.[i] || DEFAULT_LABELS[i],
    sec: Math.round(ms / 100) / 10,
  }))

  return (
    <View style={s.root}>
      <Screen bottomInset={140}>
        <View style={s.top}>
          {back}
          <PressScale
            onPress={() => toggle(techniqueToFavoritePayload(technique))}
            accessibilityLabel={fav ? 'Remove from favourites' : 'Save to favourites'}
            style={s.icon}
          >
            <Icon
              name={fav ? 'heart' : 'heart-outline'}
              size={24}
              color={fav ? Theme.color.accent : Theme.color.textPrimary}
            />
          </PressScale>
        </View>
        <View style={s.sphere}>
          <Sphere size={120} />
        </View>
        <Animated.View style={a1}>
          <Text variant="eyebrow" tone="secondary" style={s.center}>
            {`${LEVEL_LABELS[technique.level]} · ${technique.timingLabel}`.toUpperCase()}
          </Text>
          <Text variant="display" style={[s.center, s.title]}>
            {technique.name}
          </Text>
          <Text variant="body" tone="secondary" style={[s.center, s.line]}>
            {technique.benefit}
          </Text>
        </Animated.View>
        <Animated.View style={[s.rhythm, a2]}>
          {steps
            .filter((x) => x.sec > 0)
            .map((x, i) => (
              <View key={i} style={s.step}>
                <Text variant="heading" style={[s.center, s.num]}>
                  {x.sec}
                </Text>
                <Text variant="caption" tone="secondary" style={s.center}>
                  {x.label}
                </Text>
              </View>
            ))}
        </Animated.View>
        <Animated.View style={[s.length, a3]}>
          <Text variant="eyebrow" tone="secondary" style={s.center}>
            PRACTICE LENGTH
          </Text>
          <View style={s.picker}>
            <BreatheSessionDurationPicker
              valueSec={durationSec}
              onChange={setDurationSec}
              defaultDurationSec={technique.defaultDurationSec}
            />
          </View>
        </Animated.View>
      </Screen>
      <View style={s.footer}>
        <Button
          label={locked ? 'See membership' : 'Begin'}
          play={!locked}
          onPress={() => {
            if (!tryBreathingTechnique(technique.id)) {
              return
            }
            navigation.navigate('BreathingSession', { techniqueId: technique.id, durationSec })
          }}
        />
      </View>
    </View>
  )
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Theme.color.bg },
  top: { flexDirection: 'row', justifyContent: 'space-between' },
  icon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  sphere: { alignItems: 'center', marginTop: 8, height: 190, justifyContent: 'center' },
  center: { textAlign: 'center' },
  title: { marginTop: 10 },
  line: { marginTop: 12, alignSelf: 'center', maxWidth: 320 },
  gap: { marginTop: 24 },
  rhythm: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 32,
    paddingVertical: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: Theme.color.border,
  },
  step: { flex: 1, gap: 2 },
  num: { fontFamily: Theme.fonts.textMedium, fontSize: 24 },
  length: { marginTop: 32 },
  picker: { marginTop: 12 },
  footer: { position: 'absolute', left: 24, right: 24, bottom: 32 },
})
