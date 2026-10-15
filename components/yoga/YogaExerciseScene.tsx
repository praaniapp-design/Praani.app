import React, { useMemo } from 'react'
import { Animated, Image, Platform, StyleSheet, View } from 'react-native'
import Svg, { Ellipse } from 'react-native-svg'
import { PoseIllustration } from './PoseIllustration'
import { contactShadowKindForPose, fitImmersiveCharacterStage } from './yogaExerciseSceneLayout'

const SESSION_ATMOSPHERE = require('../../assets/yoga/session/session-atmosphere.png')

/** Source is square 1254² — cover on tall phones crops hard and looks over-zoomed. */
const ATMOSPHERE_SRC = 1254
/**
 * 0 = contain (full scene, letterbox), 1 = cover (fill screen, heavy crop).
 * Bias toward contain so the arch and leaf shadows stay visible and sharper.
 */
const COVER_BIAS = 0.22
const ATMOSPHERE_FILL = '#14231D'

function atmosphereUri(): string | undefined {
  const source = SESSION_ATMOSPHERE as unknown
  if (typeof source === 'string') {
    return source
  }
  if (typeof source === 'object' && source && 'uri' in source) {
    const uri = (source as { uri?: string }).uri
    return typeof uri === 'string' ? uri : undefined
  }
  if (typeof source === 'number') {
    try {
      const AssetRegistry = require('react-native/Libraries/Image/AssetRegistry') as {
        getAssetByID?: (id: number) => {
          httpServerLocation?: string
          name?: string
          type?: string
        }
      }
      const asset = AssetRegistry.getAssetByID?.(source)
      if (asset?.httpServerLocation && asset.name && asset.type) {
        return `${asset.httpServerLocation}/${asset.name}.${asset.type}`
      }
    } catch {
      return undefined
    }
  }
  return undefined
}

type AtmosphereProps = {
  width: number
  height: number
}

function atmosphereLayout(width: number, height: number) {
  const contain = Math.min(width / ATMOSPHERE_SRC, height / ATMOSPHERE_SRC)
  const cover = Math.max(width / ATMOSPHERE_SRC, height / ATMOSPHERE_SRC)
  const scale = contain + (cover - contain) * COVER_BIAS
  const size = ATMOSPHERE_SRC * scale
  return {
    size,
    left: (width - size) / 2,
    top: (height - size) / 2,
  }
}

/**
 * Full-screen session atmosphere. Zoomed out from cover so the square
 * arch scene stays sharp and fully readable on portrait phones.
 */
export function SessionAtmosphereBackground({ width, height }: AtmosphereProps) {
  const { size, left, top } = atmosphereLayout(width, height)

  if (Platform.OS === 'web') {
    const uri = atmosphereUri()
    if (uri) {
      return (
        <View style={[styles.atmosphereFill, { width, height }]} pointerEvents="none">
          <img
            src={uri}
            alt=""
            style={{
              position: 'absolute',
              left,
              top,
              width: size,
              height: size,
              objectFit: 'fill',
              pointerEvents: 'none',
            }}
          />
        </View>
      )
    }
  }

  return (
    <View style={[styles.atmosphereFill, { width, height }]} pointerEvents="none">
      <Image
        source={SESSION_ATMOSPHERE}
        style={[styles.atmosphereImage, { width: size, height: size, left, top }]}
        resizeMode="stretch"
        accessibilityIgnoresInvertColors
      />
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
                fill={`rgba(26, 43, 37, ${dims.shadowOpacity})`}
              />
              <Ellipse
                cx="74"
                cy="24"
                rx="18"
                ry={dims.shadowRy}
                fill={`rgba(26, 43, 37, ${dims.shadowOpacity})`}
              />
            </>
          ) : (
            <Ellipse
              cx="50"
              cy="22"
              rx={dims.shadowRx}
              ry={dims.shadowRy}
              fill={`rgba(26, 43, 37, ${dims.shadowOpacity})`}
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
    backgroundColor: ATMOSPHERE_FILL,
  },
  atmosphereImage: {
    position: 'absolute',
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
        objectFit: 'contain',
        objectPosition: 'center bottom',
      },
      default: {},
    }),
  },
})
