import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { View, Text, Image, Platform, StyleSheet, type ImageStyle } from 'react-native'
import { DEFAULT_POSE_ILLUSTRATION, getPoseIllustration } from '../../data/yoga-pose-illustrations'
import YogaTheme from '../../constants/YogaTheme'

export type { PoseIllustrationProps } from './PoseIllustration.types'
import type { PoseIllustrationProps } from './PoseIllustration.types'
import { Icon } from '../ui/Icon'

export const PoseIllustration: React.FC<PoseIllustrationProps> = ({
  poseSlug,
  englishName,
  style,
  resizeMode = 'contain',
  contentPosition = 'center',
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
        <Icon name="body-outline" size={40} color={YogaTheme.accent} />
        {englishName ? <Text style={styles.fallbackHint}>{englishName}</Text> : null}
      </View>
    )
  }

  const groundStyle: ImageStyle | null =
    contentPosition === 'bottom' && Platform.OS === 'web'
      ? ({ objectPosition: 'center bottom' } as ImageStyle)
      : null

  return (
    <Image
      source={bundled ?? DEFAULT_POSE_ILLUSTRATION}
      style={[style, groundStyle]}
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
