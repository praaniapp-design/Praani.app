import React, { useCallback, useEffect, useState } from 'react'
import { View, Text, Image, StyleSheet, ActivityIndicator } from 'react-native'
import type { ImageSourcePropType } from 'react-native'
import {
  DEFAULT_POSE_ILLUSTRATION,
  ensurePoseIllustrationsLoaded,
  getPoseIllustration,
} from '../../data/yoga-pose-illustrations.web'
import YogaTheme from '../../constants/YogaTheme'
import type { PoseIllustrationProps } from './PoseIllustration.types'
import { Icon } from '../ui/Icon'

function resolveImageUri(source: ImageSourcePropType | null): string | undefined {
  if (!source) {
    return undefined
  }
  if (typeof source === 'string') {
    return source
  }
  if (typeof source === 'number') {
    try {
      const AssetRegistry = require('react-native/Libraries/Image/AssetRegistry') as {
        getAssetByID?: (id: number) => { httpServerLocation?: string; name?: string; type?: string }
      }
      const asset = AssetRegistry.getAssetByID?.(source)
      if (asset?.httpServerLocation && asset.name && asset.type) {
        return `${asset.httpServerLocation}/${asset.name}.${asset.type}`
      }
    } catch {
      return undefined
    }
    return undefined
  }
  if (Array.isArray(source)) {
    return resolveImageUri(source[0] as ImageSourcePropType)
  }
  if (typeof source === 'object' && 'uri' in source && typeof source.uri === 'string') {
    return source.uri
  }
  return undefined
}

export const PoseIllustration: React.FC<PoseIllustrationProps> = ({
  poseSlug,
  englishName,
  style,
  resizeMode = 'contain',
  contentPosition = 'center',
}) => {
  const [source, setSource] = useState<ImageSourcePropType | null>(null)
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setFailed(false)

    void ensurePoseIllustrationsLoaded().then(() => {
      if (cancelled) {
        return
      }
      const bundled = getPoseIllustration(poseSlug) ?? DEFAULT_POSE_ILLUSTRATION
      setSource(bundled)
      setLoading(false)
    })

    return () => {
      cancelled = true
    }
  }, [poseSlug])

  const onError = useCallback(() => setFailed(true), [])
  const uri = resolveImageUri(source)

  if (loading && !source) {
    return (
      <View style={[styles.fallback, style]}>
        <ActivityIndicator color={YogaTheme.accent} />
      </View>
    )
  }

  if (failed || !source) {
    return (
      <View style={[styles.fallback, style]}>
        <Icon name="body-outline" size={40} color={YogaTheme.accent} />
        {englishName ? <Text style={styles.fallbackHint}>{englishName}</Text> : null}
      </View>
    )
  }

  if (contentPosition === 'bottom' && uri) {
    return (
      <img
        src={uri}
        alt={englishName ?? ''}
        onError={onError}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          objectPosition: 'center bottom',
          display: 'block',
        }}
      />
    )
  }

  return <Image source={source} style={style} resizeMode={resizeMode} onError={onError} />
}

const styles = StyleSheet.create({
  fallback: {
    backgroundColor: YogaTheme.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: YogaTheme.radius.md,
  },
  fallbackHint: {
    marginTop: 6,
    fontSize: 14,
    color: YogaTheme.textSecondary,
    textAlign: 'center',
  },
})
