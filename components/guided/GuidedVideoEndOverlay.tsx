import React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { GuidedSessionTheme } from '../../constants/GuidedSessionTheme'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { Icon } from '../ui/Icon'

type Props = {
  videoTitle: string
  nextTitle?: string
  isCourse?: boolean
  autoplayNext?: boolean
  onReplay: () => void
  onNext?: () => void
  onDone: () => void
}

export function GuidedVideoEndOverlay({
  videoTitle,
  nextTitle,
  isCourse = false,
  autoplayNext = false,
  onReplay,
  onNext,
  onDone,
}: Props): React.ReactElement {
  return (
    <View style={styles.overlay} pointerEvents="auto">
      <LinearGradient
        colors={['rgba(8, 10, 18, 0.94)', 'rgba(8, 10, 18, 0.99)']}
        style={StyleSheet.absoluteFill}
      />
      <Text style={styles.kicker}>{isCourse ? 'LESSON COMPLETE' : 'SESSION COMPLETE'}</Text>
      <Text style={styles.videoTitle} numberOfLines={2}>
        {videoTitle}
      </Text>
      <Text style={styles.title}>
        {isCourse && nextTitle && autoplayNext
          ? 'Next lesson starting…'
          : isCourse && nextTitle
          ? 'Ready for the next lesson?'
          : 'Take one slow breath'}
      </Text>
      <Text style={styles.body}>
        {isCourse && nextTitle && autoplayNext
          ? 'Continuing in playlist order inside the app — not on YouTube.'
          : isCourse && nextTitle
          ? 'Tap Next when you are ready — we stay inside the app.'
          : isCourse
          ? 'You finished this course. Stay with one calm breath.'
          : "Stay here a moment. We will not send you into YouTube's next video."}
      </Text>

      <View style={styles.actions}>
        <Pressable
          onPress={onReplay}
          style={({ pressed }) => [styles.pill, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Replay video"
        >
          <Icon name="refresh" size={16} color={HomeStudioTheme.ink} />
          <Text style={styles.pillText}>Replay</Text>
        </Pressable>
        {onNext && nextTitle ? (
          <Pressable
            onPress={onNext}
            style={({ pressed }) => [styles.pillGhost, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={`Next video: ${nextTitle}`}
          >
            <Icon name="play" size={14} color={GuidedSessionTheme.leaf} />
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
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    borderRadius: GuidedSessionTheme.stageRadius,
    overflow: 'hidden',
  },
  kicker: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.6,
    color: GuidedSessionTheme.accent,
    marginBottom: 10,
  },
  videoTitle: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 22,
    color: GuidedSessionTheme.text,
    textAlign: 'center',
    letterSpacing: -0.3,
    marginBottom: 6,
    maxWidth: 320,
  },
  title: {
    fontFamily: HomeFonts.bold,
    fontSize: 18,
    color: 'rgba(238,243,238,0.72)',
    textAlign: 'center',
  },
  body: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: 'rgba(238,243,238,0.72)',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 24,
    maxWidth: 300,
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
    backgroundColor: GuidedSessionTheme.leaf,
    borderRadius: 999,
    paddingVertical: 14,
  },
  pillText: {
    fontFamily: HomeFonts.bold,
    fontSize: 15,
    color: GuidedSessionTheme.text,
  },
  pillGhost: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 999,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: GuidedSessionTheme.accentBorder,
    backgroundColor: GuidedSessionTheme.accentSoft,
  },
  pillGhostText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: GuidedSessionTheme.leaf,
    maxWidth: '86%',
  },
  pressed: {
    opacity: 0.88,
  },
  done: {
    marginTop: 18,
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: 'rgba(255,255,255,0.5)',
  },
})
