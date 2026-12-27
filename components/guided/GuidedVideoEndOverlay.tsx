import React from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import Theme from '../../constants/night/theme'
import { Button, Sphere, Text, useEntrance } from '../ds'

type Props = {
  videoTitle: string
  nextTitle?: string
  isCourse?: boolean
  autoplayNext?: boolean
  onReplay: () => void
  onNext?: () => void
  onDone: () => void
}

const C = Theme.color

export function GuidedVideoEndOverlay({
  videoTitle,
  nextTitle,
  isCourse = false,
  autoplayNext = false,
  onReplay,
  onNext,
  onDone,
}: Props): React.ReactElement {
  const e0 = useEntrance(0)
  const e1 = useEntrance(1)
  const e2 = useEntrance(2)
  const e3 = useEntrance(3)
  const line =
    isCourse && nextTitle && autoplayNext
      ? 'Next lesson starting in the app.'
      : isCourse && nextTitle
      ? 'Ready for the next lesson when you are.'
      : isCourse
      ? 'You finished this course. Take one slow breath.'
      : 'Stay a moment. Take one slow breath.'
  return (
    <View style={s.overlay} pointerEvents="auto">
      <Animated.View style={[s.sphere, e0]}>
        <Sphere size={88} />
      </Animated.View>
      <Animated.View style={e1}>
        <Text variant="eyebrow" tone="accent" style={s.center}>
          {isCourse ? 'LESSON COMPLETE' : 'SESSION COMPLETE'}
        </Text>
        <Text variant="title" style={[s.center, s.title]} numberOfLines={2}>
          {videoTitle}
        </Text>
        <Text variant="body" tone="secondary" style={[s.center, s.line]}>
          {line}
        </Text>
      </Animated.View>
      <Animated.View style={[s.actions, e2]}>
        {onNext && nextTitle ? (
          <Button label="Next lesson" meta={nextTitle.slice(0, 22)} play onPress={onNext} />
        ) : (
          <Button label="Done" onPress={onDone} />
        )}
        <Button kind="secondary" label="Replay" onPress={onReplay} />
      </Animated.View>
      {onNext && nextTitle ? (
        <Animated.View style={e3}>
          <Button kind="quiet" label="Done" onPress={onDone} />
        </Animated.View>
      ) : null}
    </View>
  )
}

const s = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    backgroundColor: 'rgba(11,20,17,0.94)',
    overflow: 'hidden',
    zIndex: 20,
  },
  sphere: { marginBottom: 8, height: 100, alignItems: 'center', justifyContent: 'center' },
  center: { textAlign: 'center' },
  title: { marginTop: 8, maxWidth: 300 },
  line: { marginTop: 8, marginBottom: 24, maxWidth: 280, color: C.textSecondary },
  actions: { width: '100%', maxWidth: 320, gap: 12 },
})
