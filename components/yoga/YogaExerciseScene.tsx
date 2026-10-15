import React, { useMemo } from 'react'
import { Animated, Platform, StyleSheet, View } from 'react-native'
import Svg, { Ellipse } from 'react-native-svg'
import { PoseIllustration } from './PoseIllustration'
import { Atmosphere } from '../ds'
import { contactShadowKindForPose, fitImmersiveCharacterStage } from './yogaExerciseSceneLayout'

type AtmosphereProps = {
  width: number
  height: number
}

/**
 * Full-screen session atmosphere. Zoomed out from cover so the square
 * arch scene stays sharp and fully readable on portrait phones.
 */
export function SessionAtmosphereBackground({ width, height }: AtmosphereProps) {
  return (
    <View style={[styles.atmosphereFill, { width, height }]} pointerEvents="none">
      <Atmosphere />
    </View>
  )
}

type Props = {
  poseSlug: string
  englishName?: string
  poseCategory?: string
  availableWidth: number
  availableHeight: number
  fadeAnim?: Animated.Value
}

/**
 * Foreground exercise layer: PoseIllustration + a subtle contact shadow.
 * The atmosphere is painted behind the whole GuidedSessionScreen.
 */
export function YogaExerciseScene({
  poseSlug,
  englishName,
  poseCategory,
  availableWidth,
  availableHeight,
  fadeAnim,
}: Props) {
  const shadowKind = useMemo(
    () => contactShadowKindForPose(poseSlug, poseCategory),
    [poseSlug, poseCategory]
  )
  const dims = useMemo(
    () => fitImmersiveCharacterStage(availableWidth, availableHeight, shadowKind),
    [availableWidth, availableHeight, shadowKind]
  )

  const content = (
    <View
      style={[styles.stage, { width: dims.stageWidth, height: dims.stageHeight }]}
      accessibilityRole="image"
      accessibilityLabel={englishName ? `Pose: ${englishName}` : 'Yoga pose'}
    >
      <View
        style={[
          styles.contactShadowWrap,
          {
            left: dims.contactShadowLeft,
            width: dims.contactShadowWidth,
            height: dims.contactShadowHeight,
            bottom: dims.contactShadowBottom,
          },
        ]}
        pointerEvents="none"
      >
        <Svg width="100%" height="100%" viewBox="0 0 100 40">
          {shadowKind === 'span' ? (
            <>
              <Ellipse
                cx="26"
                cy="24"
                rx="18"
                ry={dims.shadowRy}
                fill={`rgba(5, 10, 8, ${dims.shadowOpacity})`}
              />
              <Ellipse
                cx="74"
                cy="24"
                rx="18"
                ry={dims.shadowRy}
                fill={`rgba(5, 10, 8, ${dims.shadowOpacity})`}
              />
            </>
          ) : (
            <Ellipse
              cx="50"
              cy="22"
              rx={dims.shadowRx}
              ry={dims.shadowRy}
              fill={`rgba(5, 10, 8, ${dims.shadowOpacity})`}
            />
          )}
        </Svg>
      </View>

      <View
        style={[
          styles.characterAnchor,
          {
            left: dims.characterLeft,
            width: dims.characterWidth,
            height: dims.characterHeight,
            bottom: dims.characterBottom,
          },
        ]}
      >
        <PoseIllustration
          poseSlug={poseSlug}
          englishName={englishName}
          resizeMode="contain"
          contentPosition="bottom"
          style={styles.characterImage}
        />
      </View>
    </View>
  )

  if (fadeAnim) {
    return <Animated.View style={{ opacity: fadeAnim }}>{content}</Animated.View>
  }
  return content
}

const styles = StyleSheet.create({
  atmosphereFill: {
    position: 'absolute',
    top: 0,
    left: 0,
    overflow: 'hidden',
    backgroundColor: '#0B1411',
  },
  stage: {
    alignSelf: 'center',
    overflow: 'visible',
    backgroundColor: 'transparent',
  },
  contactShadowWrap: {
    position: 'absolute',
  },
  characterAnchor: {
    position: 'absolute',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  characterImage: {
    width: '100%',
    height: '100%',
    ...Platform.select({
      web: {
        filter: 'grayscale(1) sepia(0.35) hue-rotate(75deg) saturate(1.4) brightness(1.15)',
        objectFit: 'contain',
        objectPosition: 'center bottom',
      },
      default: {},
    }),
  },
})
