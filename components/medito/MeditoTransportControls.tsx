import React from 'react'
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native'
import YogaTheme from '../../constants/YogaTheme'
import AppTheme from '../../constants/AppTheme'
import { NumericFonts } from '../../constants/HomeTypography'
import { Icon } from '../ui/Icon'

type Props = {
  isPlaying: boolean
  onPlayPause: () => void
  onReplay: () => void
  onForward: () => void
  positionTime: string
  durationTime: string
  accentColor?: string
  lightTheme?: boolean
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

export const MeditoTransportControls: React.FC<Props> = ({
  isPlaying,
  onPlayPause,
  onReplay,
  onForward,
  positionTime,
  durationTime,
  accentColor = AppTheme.colors.brand.meditate,
  lightTheme = false,
}) => {
  const sideIconColor = lightTheme ? '#fff' : YogaTheme.text
  const sideBg = lightTheme ? 'rgba(255,255,255,0.2)' : YogaTheme.surface
  const sideBorder = lightTheme ? 'rgba(255,255,255,0.35)' : YogaTheme.border
  const timeColor = lightTheme ? 'rgba(255,255,255,0.85)' : YogaTheme.textSecondary

  return (
    <View style={styles.wrap}>
      <View style={styles.timeRow}>
        <Text style={[styles.time, { color: timeColor }]}>{positionTime}</Text>
        <Text style={[styles.time, { color: timeColor }]}>{durationTime}</Text>
      </View>
      <View style={styles.row}>
        <TouchableOpacity
          onPress={onReplay}
          style={[styles.sideBtn, { backgroundColor: sideBg, borderColor: sideBorder }]}
          accessibilityLabel="Back 10 seconds"
          activeOpacity={0.75}
        >
          <Icon name="skip-previous" size={28} color={sideIconColor} />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onPlayPause}
          style={[styles.playBtn, { backgroundColor: accentColor }]}
          accessibilityLabel={isPlaying ? 'Pause' : 'Play'}
          activeOpacity={0.85}
        >
          <Icon
            name={isPlaying ? 'pause' : 'play-arrow'}
            size={36}
            color="#fff"
            style={!isPlaying ? styles.playIconOffset : undefined}
          />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onForward}
          style={[styles.sideBtn, { backgroundColor: sideBg, borderColor: sideBorder }]}
          accessibilityLabel="Forward 10 seconds"
          activeOpacity={0.75}
        >
          <Icon name="skip-next" size={28} color={sideIconColor} />
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    alignItems: 'center',
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 280,
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  time: {
    fontFamily: NumericFonts.semiBold,
    fontSize: 14,
    fontVariant: ['tabular-nums'],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 28,
    paddingVertical: 4,
  },
  sideBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
  playBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
  playIconOffset: {
    marginLeft: 4,
  },
})
