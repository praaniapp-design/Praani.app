import React, { useEffect, useRef } from 'react'
import { View, Text, StyleSheet, Animated, Dimensions } from 'react-native'
import { YogaPose } from '../../data/yoga-data'
import { PoseIllustration } from './PoseIllustration'
import YogaTheme from '../../constants/YogaTheme'

interface Props {
  pose: YogaPose
  fadeAnim: Animated.Value
  imageSize?: number
  /** Pushes illustration below a floating top overlay (progress + toolbar). */
  imageTopInset?: number
  /** Dark immersive session player (GuidedSession). */
  variant?: 'hub' | 'session'
  onPressInfo?: () => void
}

const BREATH_LABEL: Record<NonNullable<YogaPose['breath_cue']>, string> = {
  inhale: 'Inhale',
  exhale: 'Exhale',
  hold: 'Hold',
}

const defaultImageSize = () => {
  const { width, height } = Dimensions.get('window')
  return Math.min(width * 0.72, height * 0.4, 360)
}

export const PoseCard: React.FC<Props> = ({
  pose,
  fadeAnim,
  imageSize,
  imageTopInset = 0,
  variant = 'hub',
}) => {
  const isSession = variant === 'session'
  const size = imageSize ?? defaultImageSize()
  const pulseAnim = useRef(new Animated.Value(1)).current
  const loopRef = useRef<Animated.CompositeAnimation | null>(null)

  useEffect(() => {
    loopRef.current?.stop()
    pulseAnim.setValue(1)

    const cue = pose.breath_cue
    if (cue === 'inhale' || cue === 'exhale') {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.25, duration: 1200, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 1200, useNativeDriver: true }),
        ])
      )
      loopRef.current = loop
      loop.start()
      return () => {
        loop.stop()
        loopRef.current = null
      }
    }
    return undefined
  }, [pose.slug, pose.breath_cue, pulseAnim])

  const breathLabel = pose.breath_cue ? BREATH_LABEL[pose.breath_cue] : null

  return (
    <Animated.View
      style={[styles.container, isSession && styles.containerSession, { opacity: fadeAnim }]}
    >
      <PoseIllustration
        poseSlug={pose.slug}
        englishName={pose.english_name}
        style={{ width: size, height: size, marginTop: imageTopInset }}
      />
      {/* Session pose name is rendered by GuidedSessionScreen between the circle and timer. */}
      {!isSession ? (
        <View style={styles.nameBlock}>
          <Text style={styles.englishName} numberOfLines={2}>
            {pose.english_name}
          </Text>
          {pose.category_label ? (
            <Text style={styles.categoryLabel}>{pose.category_label}</Text>
          ) : null}
        </View>
      ) : null}
      {!isSession && breathLabel && (
        <View style={styles.breathRow}>
          <Animated.View style={[styles.breathDot, { transform: [{ scale: pulseAnim }] }]} />
          <Text style={styles.breathLabel}>{breathLabel}</Text>
        </View>
      )}
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingHorizontal: YogaTheme.spacing.md,
    paddingTop: 0,
    marginTop: 0,
    marginBottom: YogaTheme.spacing.xs,
  },
  containerSession: {
    paddingHorizontal: 0,
    marginBottom: 0,
  },
  nameBlock: {
    alignItems: 'center',
    marginTop: YogaTheme.spacing.xs,
    gap: 2,
  },
  englishName: {
    fontSize: 22,
    fontWeight: '700',
    color: YogaTheme.text,
    letterSpacing: -0.4,
    textAlign: 'center',
  },
  categoryLabel: {
    fontSize: 14,
    color: YogaTheme.textSecondary,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  breathRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: YogaTheme.spacing.sm,
    gap: YogaTheme.spacing.sm,
  },
  breathDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: YogaTheme.accent,
  },
  breathLabel: {
    fontSize: 14,
    color: YogaTheme.accent,
    fontWeight: '600',
  },
})
