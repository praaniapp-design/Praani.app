import React, { useCallback, useEffect, useState } from 'react'
import {
  View,
  Text,
  Image,
  StyleSheet,
  ImageResizeMode,
  StyleProp,
  ImageStyle,
  ActivityIndicator,
} from 'react-native'
import type { ImageSourcePropType } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import {
  DEFAULT_POSE_ILLUSTRATION,
  ensurePoseIllustrationsLoaded,
  getPoseIllustration,
} from '../../data/yoga-pose-illustrations.web'
import YogaTheme from '../../constants/YogaTheme'
import type { PoseIllustrationProps } from './PoseIllustration.types'

export const PoseIllustration: React.FC<PoseIllustrationProps> = ({
  poseSlug,
  englishName,
  style,
  resizeMode = 'contain',
}) => {
  const [source, setSource] = useState<ImageSourcePropType | null>(null)
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setFailed(false)

    void ensurePoseIllustrationsLoaded().then(() => {
      if (cancelled) return
      const bundled = getPoseIllustration(poseSlug) ?? DEFAULT_POSE_ILLUSTRATION
      setSource(bundled)
      setLoading(false)
    })

    return () => {
      cancelled = true
    }
  }, [poseSlug])

  const onError = useCallback(() => setFailed(true), [])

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
        <Ionicons name="body-outline" size={40} color={YogaTheme.accent} />
        {englishName ? <Text style={styles.fallbackHint}>{englishName}</Text> : null}
      </View>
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
    fontSize: 12,
    color: YogaTheme.textSecondary,
    textAlign: 'center',
  },
})
