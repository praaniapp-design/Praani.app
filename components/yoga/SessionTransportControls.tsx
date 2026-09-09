import React from 'react'
import { View, TouchableOpacity, StyleSheet, Platform } from 'react-native'
import YogaTheme from '../../constants/YogaTheme'
import { Icon } from '../ui/Icon'

export interface SessionTransportControlsProps {
  onPrevious: () => void
  onPlayPause: () => void
  onNext: () => void
  isPlaying: boolean
  canGoPrevious: boolean
  accentColor: string
  frosted?: boolean
}

export const SessionTransportControls: React.FC<SessionTransportControlsProps> = ({
  onPrevious,
  onPlayPause,
  onNext,
  isPlaying,
  canGoPrevious,
  accentColor,
  frosted = false,
}) => (
  <View style={styles.row}>
    <TouchableOpacity
      onPress={onPrevious}
      disabled={!canGoPrevious}
      style={[
        styles.sideBtn,
        frosted && styles.sideBtnFrosted,
        !canGoPrevious && styles.sideBtnDisabled,
      ]}
      accessibilityLabel="Previous pose"
      activeOpacity={0.75}
    >
      <Icon
        name="skip-previous"
        size={28}
        color={canGoPrevious ? YogaTheme.text : YogaTheme.textMuted}
      />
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
      onPress={onNext}
      style={[styles.sideBtn, frosted && styles.sideBtnFrosted]}
      accessibilityLabel="Next pose"
      activeOpacity={0.75}
      hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
    >
      <Icon name="skip-next" size={28} color={YogaTheme.text} />
    </TouchableOpacity>
  </View>
)

const shadow = Platform.select({
  ios: {
    shadowColor: YogaTheme.shadows.card.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 6,
  },
  android: { elevation: 3 },
  default: {},
})

const styles = StyleSheet.create({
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
    backgroundColor: YogaTheme.surface,
    borderWidth: 1,
    borderColor: YogaTheme.border,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
  sideBtnFrosted: {
    backgroundColor: 'rgba(255, 251, 246, 0.62)',
    borderColor: 'rgba(26, 43, 37, 0.08)',
  },
  sideBtnDisabled: {
    opacity: 0.45,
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
