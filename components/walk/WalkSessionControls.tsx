import { LinearGradient } from 'expo-linear-gradient'
import React, { useRef } from 'react'
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { HomeFonts } from '../../constants/HomeTypography'
import { Icon } from '../ui/Icon'

const PLAY_GRADIENT = ['#5CE1E6', '#3D8B7A'] as const

type Props = {
  paused: boolean
  onTogglePlay: () => void
  onEnd: () => void
}

/**
 * Breathe-style transport for Walk — 64px gradient play/pause + glass stop.
 */
export function WalkSessionControls({
  paused,
  onTogglePlay,
  onEnd,
}: Props): React.ReactElement {
  const playScale = useRef(new Animated.Value(1)).current

  const pressIn = () => {
    Animated.spring(playScale, {
      toValue: 0.92,
      useNativeDriver: true,
      friction: 6,
      tension: 200,
    }).start()
  }

  const pressOut = () => {
    Animated.spring(playScale, {
      toValue: 1,
      useNativeDriver: true,
      friction: 5,
      tension: 160,
    }).start()
  }

  return (
    <View style={styles.row}>
      <View style={styles.sideSlot}>
        <Pressable
          onPress={onEnd}
          style={({ pressed }) => [styles.sideBtn, pressed && styles.sidePressed]}
          accessibilityRole="button"
          accessibilityLabel="End walk"
        >
          <Icon name="stop" size={18} color="rgba(255,255,255,0.88)" />
        </Pressable>
        <Text style={styles.sideCaption}>End</Text>
      </View>

      <Pressable
        onPress={onTogglePlay}
        onPressIn={pressIn}
        onPressOut={pressOut}
        accessibilityRole="button"
        accessibilityLabel={paused ? 'Resume walk' : 'Pause walk'}
        style={styles.playOuter}
      >
        <Animated.View style={[styles.playScaleWrap, { transform: [{ scale: playScale }] }]}>
          <LinearGradient
            colors={[...PLAY_GRADIENT]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.playInner}
          >
            <Icon
              name={paused ? 'play' : 'pause'}
              size={28}
              color="#fff"
              style={paused ? styles.playNudge : undefined}
            />
          </LinearGradient>
        </Animated.View>
      </Pressable>

      <View style={styles.sideSlot} />
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 28,
    paddingTop: 4,
  },
  sideSlot: {
    width: 56,
    alignItems: 'center',
    gap: 6,
  },
  sideBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
  },
  sidePressed: { opacity: 0.75, transform: [{ scale: 0.96 }] },
  sideCaption: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    color: 'rgba(255,255,255,0.45)',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  playOuter: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#5CE1E6',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.45,
        shadowRadius: 16,
      },
      android: { elevation: 10 },
      web: { boxShadow: '0 10px 32px rgba(92, 225, 230, 0.38)' },
      default: {},
    }),
  },
  playScaleWrap: {
    width: '100%',
    height: '100%',
  },
  playInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playNudge: {
    marginLeft: 3,
  },
})
