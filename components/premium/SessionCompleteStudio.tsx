import React, { useEffect } from 'react'
import { Animated, Platform, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import * as Haptics from 'expo-haptics'
import { Atmosphere, Button, Sphere, Text, useEntrance } from '../ds'

const COACH_NOTE: Record<'yoga' | 'breathe' | 'meditate' | 'sound', string> = {
  yoga: 'Move gently for the next few minutes.',
  breathe: 'Notice your shoulders and jaw. Carry this slower rhythm into what is next.',
  meditate: 'No need to rush back. Let the quiet sit a moment longer.',
  sound: 'Ease back in slowly. Spend your rested attention well.',
}

type Props = {
  title: string
  durationMinutes: number
  streak?: number
  modality: 'yoga' | 'breathe' | 'meditate' | 'sound'
  onRestart: () => void
  onExit: () => void
  exitLabel?: string
  /** Optional soft card under the coach note (e.g. earbuds offer for non-members). */
  promo?: React.ReactNode
}

/** Completion: one sphere, one headline, one line, one primary action. */
export function SessionCompleteStudio({
  title,
  durationMinutes,
  streak = 0,
  modality,
  onRestart,
  onExit,
  exitLabel = 'Done',
  promo,
}: Props) {
  useEffect(() => {
    if (Platform.OS !== 'web') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    }
  }, [])
  const a0 = useEntrance(0)
  const a1 = useEntrance(1)
  const a2 = useEntrance(2)
  const a3 = useEntrance(3)
  return (
    <View style={s.root}>
      <Atmosphere />
      <SafeAreaView style={s.safe} edges={['top', 'bottom']}>
        <View style={s.center}>
          <Animated0 style={a0}>
            <Sphere size={promo ? 96 : 150} />
          </Animated0>
          <Animated0 style={a1}>
            <Text variant="eyebrow" tone="secondary" style={s.eyebrow}>
              {`${title} · ${durationMinutes} min`.toUpperCase()}
            </Text>
            <Text variant="display" style={s.h}>
              Well done.
            </Text>
          </Animated0>
          <Animated0 style={a2}>
            <Text variant="body" tone="secondary" style={s.line}>
              {streak > 1 ? `${streak}-day streak. ` : ''}
              {COACH_NOTE[modality]}
            </Text>
          </Animated0>
          {promo ? (
            <Animated0 style={[a2, { width: '100%', marginTop: 20 }]}>{promo}</Animated0>
          ) : null}
        </View>
        <Animated0 style={[s.actions, a3]}>
          <Button label={exitLabel} onPress={onExit} />
          <Button label="Practise again" kind="quiet" onPress={onRestart} />
        </Animated0>
      </SafeAreaView>
    </View>
  )
}

const Animated0 = Animated.View

const s = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1, paddingHorizontal: 24 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  eyebrow: { textAlign: 'center', marginTop: 8 },
  h: { textAlign: 'center', marginTop: 12 },
  line: { textAlign: 'center', marginTop: 12, maxWidth: 320, alignSelf: 'center' },
  actions: { gap: 8, paddingBottom: 24 },
})
