import { Image, Platform, StyleSheet, View } from 'react-native'
import type { ImageSourcePropType } from 'react-native'
import { webStyle } from '../utils/webStyle'
import { WebDiv } from './WebDiv'

type Props = {
  source: ImageSourcePropType
  size?: number
  /** 0–1 overall opacity of the guide */
  opacity?: number
}

/**
 * Concept A — soft muted pose behind the progress ring.
 * Colour stays readable; timer/chrome stay primary.
 */
export function SoftPoseGuide({ source, size = 252, opacity = 0.58 }: Props) {
  const inner = size * 0.92

  return (
    <View
      pointerEvents="none"
      style={[
        styles.wrap,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
        },
        webStyle({
          overflow: 'hidden',
          opacity,
        }),
      ]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Image
        source={source}
        style={[
          styles.img,
          {
            width: inner * 1.35,
            height: inner * 1.35,
            marginLeft: -inner * 0.175,
            marginTop: -inner * 0.12,
          },
        ]}
        resizeMode="cover"
      />
      {/* Soft colour veil so pose meets Moment palette without going grey */}
      {Platform.OS === 'web' ? (
        <WebDiv
          style={webStyle({
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            background:
              'radial-gradient(circle at 50% 42%, rgba(255,176,72,.18) 0%, rgba(28,48,36,.22) 55%, rgba(12,22,18,.55) 100%)',
            mixBlendMode: 'soft-light',
            pointerEvents: 'none',
          })}
        />
      ) : (
        <View style={[styles.veilNative, { borderRadius: size / 2 }]} />
      )}
      {/* Soft veil only — timer lives below the ring so pose/face stay readable */}
      {Platform.OS === 'web' ? (
        <WebDiv
          style={webStyle({
            position: 'absolute',
            inset: '22%',
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(10,18,14,.22) 0%, rgba(10,18,14,.08) 55%, transparent 100%)',
            pointerEvents: 'none',
          })}
        />
      ) : (
        <View style={[styles.centerDim, { opacity: 0.45 }]} />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  img: {
    position: 'absolute',
  },
  veilNative: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(40, 70, 50, 0.28)',
  },
  centerDim: {
    position: 'absolute',
    width: '64%',
    height: '64%',
    borderRadius: 999,
    backgroundColor: 'rgba(10, 18, 14, 0.4)',
  },
})
