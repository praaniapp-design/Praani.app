import React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { HomeFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'
import { Icon } from '../ui/Icon'

type Props = {
  nextTitle?: string
  onReplay: () => void
  onNext?: () => void
  onDone: () => void
}

export function GuidedVideoEndOverlay({
  nextTitle,
  onReplay,
  onNext,
  onDone,
}: Props): React.ReactElement {
  return (
    <View style={styles.overlay} pointerEvents="auto">
      <LinearGradient
        colors={['rgba(8, 10, 18, 0.92)', 'rgba(8, 10, 18, 0.98)']}
        style={StyleSheet.absoluteFill}
      />
      <Text style={styles.kicker}>COMPLETED</Text>
      <Text style={styles.title}>Take one slow breath</Text>
      <Text style={styles.body}>Stay here. We will not send you into YouTube’s next video.</Text>

      <View style={styles.actions}>
        <Pressable
          onPress={onReplay}
          style={({ pressed }) => [styles.pill, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Replay video"
        >
          <Icon name="refresh" size={16} color="#0A0B14" />
          <Text style={styles.pillText}>Replay</Text>
        </Pressable>
        {onNext && nextTitle ? (
          <Pressable
            onPress={onNext}
            style={({ pressed }) => [styles.pillGhost, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={`Next video: ${nextTitle}`}
          >
            <Icon name="play" size={14} color={HomeStudioTheme.accent} />
            <Text style={styles.pillGhostText} numberOfLines={1}>
              Next · {nextTitle}
            </Text>
          </Pressable>
        ) : null}
      </View>

      <Pressable onPress={onDone} hitSlop={10} accessibilityRole="button">
        <Text style={styles.done}>Done</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 22,
  },
  kicker: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.5,
    color: HomeStudioTheme.accent,
    marginBottom: 8,
  },
  title: {
    fontFamily: HomeFonts.bold,
    fontSize: 24,
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  body: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: 'rgba(255,255,255,0.65)',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 22,
    maxWidth: 280,
  },
  actions: {
    width: '100%',
    gap: 10,
    maxWidth: 340,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: HomeStudioTheme.accent,
    borderRadius: 999,
    paddingVertical: 13,
  },
  pillText: {
    fontFamily: HomeFonts.bold,
    fontSize: 15,
    color: '#0A0B14',
  },
  pillGhost: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 999,
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: 'rgba(92,225,230,0.4)',
    backgroundColor: 'rgba(92,225,230,0.08)',
  },
  pillGhostText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: HomeStudioTheme.accent,
    maxWidth: '86%',
  },
  pressed: {
    opacity: 0.88,
  },
  done: {
    marginTop: 16,
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: 'rgba(255,255,255,0.5)',
  },
})
