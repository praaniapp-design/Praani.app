import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { View, Text, Image, StyleSheet, ImageResizeMode, StyleProp, ImageStyle } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { DEFAULT_POSE_ILLUSTRATION, getPoseIllustration } from '../../data/yoga-pose-illustrations'
import YogaTheme from '../../constants/YogaTheme'

export type { PoseIllustrationProps } from './PoseIllustration.types'
import type { PoseIllustrationProps } from './PoseIllustration.types'

export const PoseIllustration: React.FC<PoseIllustrationProps> = ({
  poseSlug,
  englishName,
  style,
  resizeMode = 'contain',
}) => {
  const bundled = useMemo(() => getPoseIllustration(poseSlug), [poseSlug])
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [poseSlug, bundled])

  const onError = useCallback(() => setFailed(true), [])

  if (failed) {
    return (
      <View style={[styles.fallback, style]}>
        <Ionicons name="body-outline" size={40} color={YogaTheme.accent} />
        {englishName ? <Text style={styles.fallbackHint}>{englishName}</Text> : null}
      </View>
    )
  }

  return (
    <Image
      source={bundled ?? DEFAULT_POSE_ILLUSTRATION}
      style={style}
      resizeMode={resizeMode}
      onError={onError}
    />
  )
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
