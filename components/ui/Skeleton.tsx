import React, { useEffect } from 'react'
import { Animated, StyleSheet, View, ViewStyle } from 'react-native'
import YogaTheme from '../../constants/YogaTheme'

type Props = {
  width?: number | `${number}%`
  height: number
  borderRadius?: number
  style?: ViewStyle
}

export function Skeleton({
  width = '100%',
  height,
  borderRadius = YogaTheme.radius.md,
  style,
}: Props) {
  const opacity = React.useRef(new Animated.Value(0.45)).current

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.85, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.45, duration: 700, useNativeDriver: true }),
      ])
    )
    loop.start()
    return () => loop.stop()
  }, [opacity])

  return (
    <Animated.View
      style={[styles.base, { width, height, borderRadius, opacity }, style]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  )
}

export function SkeletonRow({ style }: { style?: ViewStyle }) {
  return (
    <View style={[styles.row, style]}>
      <Skeleton width={120} height={140} borderRadius={YogaTheme.radius.lg} />
      <Skeleton width={120} height={140} borderRadius={YogaTheme.radius.lg} />
      <Skeleton width={120} height={140} borderRadius={YogaTheme.radius.lg} />
    </View>
  )
}

export function SkeletonStatCards() {
  return (
    <View style={styles.statRow}>
      <Skeleton width={150} height={120} borderRadius={YogaTheme.radius.md} />
      <Skeleton width={150} height={120} borderRadius={YogaTheme.radius.md} />
      <Skeleton width={150} height={120} borderRadius={YogaTheme.radius.md} />
    </View>
  )
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: YogaTheme.surfaceMuted,
  },
  row: {
    flexDirection: 'row',
    gap: 14,
    paddingHorizontal: YogaTheme.spacing.lg,
    paddingBottom: 8,
  },
  statRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 30,
  },
})
