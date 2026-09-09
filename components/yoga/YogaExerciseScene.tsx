import React, { useMemo } from 'react'
import { Animated, Image, Platform, StyleSheet, View } from 'react-native'
import Svg, { Ellipse } from 'react-native-svg'
import { PoseIllustration } from './PoseIllustration'
import { contactShadowKindForPose, fitImmersiveCharacterStage } from './yogaExerciseSceneLayout'

const SESSION_ATMOSPHERE = require('../../assets/yoga/session/session-atmosphere.png')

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

/**
 * Full-screen session atmosphere. Cover + centered so the square source
 * keeps the arch in view on portrait phones (crops left/right, not the floor).
 */
export function SessionAtmosphereBackground({ width, height }: AtmosphereProps) {
  if (Platform.OS === 'web') {
    const uri = atmosphereUri()
    if (uri) {
      return (
        <img
          src={uri}
          alt=""
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center center',
            pointerEvents: 'none',
          }}
        />
      )
    }
  }

  return (
    <Image
      source={SESSION_ATMOSPHERE}
      style={[styles.atmosphere, { width, height }]}
      resizeMode="cover"
      accessibilityIgnoresInvertColors
    />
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
  atmosphere: {
    position: 'absolute',
    top: 0,
    left: 0,
    ...Platform.select({
      web: {
        objectFit: 'cover',
        objectPosition: 'center center',
      },
      default: {},
    }),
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
