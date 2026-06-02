import React, { useEffect, useRef } from 'react'
import { Animated, View, Text, StyleSheet } from 'react-native'
import Svg, { Circle } from 'react-native-svg'
import YogaTheme from '../../constants/YogaTheme'

interface Props {
  progress: number
  timeRemaining: number
  isResting: boolean
  restTimeRemaining: number
  isSideSwitch?: boolean
  sideSwitchRemaining?: number
  size?: number
  color?: string
}

const AnimatedCircle = Animated.createAnimatedComponent(Circle)

export const PoseCountdownRing: React.FC<Props> = ({
  progress,
  timeRemaining,
  isResting,
  restTimeRemaining,
  isSideSwitch = false,
  sideSwitchRemaining = 0,
  size = 180,
  color = YogaTheme.accent,
}) => {
  const radius = (size - 16) / 2
  const circumference = 2 * Math.PI * radius
  const strokeDash = circumference * (1 - progress)

  const animProgress = useRef(new Animated.Value(progress)).current

  useEffect(() => {
    Animated.timing(animProgress, {
      toValue: progress,
      duration: 900,
      useNativeDriver: false,
    }).start()
  }, [progress])

  const displayTime = isSideSwitch
    ? sideSwitchRemaining
    : isResting
    ? restTimeRemaining
    : timeRemaining
  const displayLabel = isSideSwitch ? 'Switch' : isResting ? 'Rest' : 'Hold'
  const ringColor = isResting ? YogaTheme.rest : isSideSwitch ? YogaTheme.journeyGold : color
  const centerColor = isResting
    ? YogaTheme.rest
    : isSideSwitch
    ? YogaTheme.journeyGold
    : YogaTheme.textPrimary

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="rgba(0,0,0,0.08)"
          strokeWidth={8}
          fill="none"
        />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={ringColor}
          strokeWidth={8}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDash}
          strokeLinecap="round"
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      <View style={styles.center} pointerEvents="none">
        <Text style={[styles.timeText, { color: centerColor }]}>{displayTime}</Text>
        <Text style={styles.labelText}>{displayLabel}</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { position: 'relative', alignItems: 'center', justifyContent: 'center' },
  center: { position: 'absolute', alignItems: 'center' },
  timeText: { fontSize: 40, fontWeight: '700', letterSpacing: -1 },
  labelText: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
})
