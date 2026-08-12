import React from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { GuidedSessionTheme } from '../../constants/GuidedSessionTheme'
import { HomeFonts, NumericFonts } from '../../constants/HomeTypography'
import { Icon } from '../ui/Icon'

type Props = {
  isPlaying: boolean
  currentTime: string
  duration: string
  progress: number
  onPlayPause: () => void
  onBack10: () => void
  onForward10: () => void
}

const shadow = Platform.select({
  ios: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  android: { elevation: 4 },
  default: {},
})

export function GuidedVideoTransport({
  isPlaying,
  currentTime,
  duration,
  progress,
  onPlayPause,
  onBack10,
  onForward10,
}: Props): React.ReactElement {
  return (
    <View style={styles.wrap} pointerEvents="box-none">
      <View style={styles.timeRow}>
        <Text style={styles.time}>{currentTime}</Text>
        <Text style={styles.time}>{duration}</Text>
      </View>

      <View style={styles.barTrack} pointerEvents="none" accessibilityElementsHidden>
        <View style={[styles.barFill, { width: `${progress * 100}%` }]} />
      </View>

      <View style={styles.row}>
        <Pressable
          onPress={onBack10}
          style={styles.sideBtn}
          accessibilityRole="button"
          accessibilityLabel="Back 10 seconds"
        >
          <Icon name="replay-10" size={18} color="#FFFFFF" />
          <Text style={styles.skipNum}>10</Text>
        </Pressable>

        <Pressable
          onPress={onPlayPause}
          style={styles.playBtn}
          accessibilityRole="button"
          accessibilityLabel={isPlaying ? 'Pause' : 'Play'}
        >
          <Icon
            name={isPlaying ? 'pause' : 'play'}
            size={28}
            color="#0A0B14"
            style={!isPlaying ? styles.playIconOffset : undefined}
          />
        </Pressable>

        <Pressable
          onPress={onForward10}
          style={styles.sideBtn}
          accessibilityRole="button"
          accessibilityLabel="Forward 10 seconds"
        >
          <Icon name="forward-10" size={18} color="#FFFFFF" />
          <Text style={styles.skipNum}>10</Text>
        </Pressable>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    paddingHorizontal: 14,
    paddingBottom: 12,
    paddingTop: 18,
    backgroundColor: GuidedSessionTheme.scrim,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  time: {
    fontFamily: NumericFonts.semiBold,
    fontSize: 12,
    color: 'rgba(255,255,255,0.85)',
    fontVariant: ['tabular-nums'],
  },
  barTrack: {
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.22)',
    overflow: 'hidden',
    marginBottom: 12,
  },
  barFill: {
    height: 3,
    borderRadius: 2,
    backgroundColor: GuidedSessionTheme.accent,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 28,
  },
  sideBtn: {
    minWidth: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
  skipNum: {
    fontFamily: HomeFonts.bold,
    fontSize: 9,
    color: 'rgba(255,255,255,0.9)',
    marginTop: -2,
  },
  playBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: GuidedSessionTheme.accent,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
  playIconOffset: {
    marginLeft: 3,
  },
})
