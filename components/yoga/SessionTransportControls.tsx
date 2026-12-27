import React, { useRef } from 'react'
import { Animated, View, Pressable, StyleSheet, Platform } from 'react-native'
import YogaTheme from '../../constants/night/YogaTheme'
import YogaSessionTheme from '../../constants/YogaSessionTheme'
import { HomeStudioTheme, PraaniTheme } from '../../constants/night/HomeStudioTheme'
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
}) => {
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

  // Session (frosted): white disc + forest ring + forest glyph — reads outdoors on cream leaf.
  const sideBg = frosted ? YogaSessionTheme.chromeBg : YogaTheme.surface
  const sideBorder = frosted ? PraaniTheme.primary : YogaTheme.border
  const iconOn = frosted ? PraaniTheme.primary : YogaTheme.text
  const iconOff = frosted ? 'rgba(143,209,168,0.72)' : YogaTheme.textMuted

  return (
    <View style={styles.row}>
      <Pressable
        onPress={onPrevious}
        disabled={!canGoPrevious}
        style={({ pressed }) => [
          styles.sideBtn,
          frosted && styles.sideBtnSession,
          { backgroundColor: sideBg, borderColor: sideBorder },
          pressed && canGoPrevious && styles.sidePressed,
        ]}
        accessibilityLabel="Previous pose"
        accessibilityRole="button"
        accessibilityState={{ disabled: !canGoPrevious }}
        hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
      >
        <Icon name="skip-previous" size={28} color={canGoPrevious ? iconOn : iconOff} />
      </Pressable>

      <Pressable
        onPress={onPlayPause}
        onPressIn={pressIn}
        onPressOut={pressOut}
        style={styles.playOuter}
        accessibilityLabel={isPlaying ? 'Pause' : 'Play'}
        accessibilityRole="button"
      >
        <Animated.View
          style={[
            styles.playScaleWrap,
            { backgroundColor: accentColor, transform: [{ scale: playScale }] },
          ]}
        >
          <Icon
            name={isPlaying ? 'pause' : 'play-arrow'}
            size={34}
            color="#0B1411"
            style={!isPlaying ? styles.playIconOffset : undefined}
          />
        </Animated.View>
      </Pressable>

      <Pressable
        onPress={onNext}
        style={({ pressed }) => [
          styles.sideBtn,
          frosted && styles.sideBtnSession,
          { backgroundColor: sideBg, borderColor: sideBorder },
          pressed && styles.sidePressed,
        ]}
        accessibilityLabel="Next pose"
        accessibilityRole="button"
        hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
      >
        <Icon name="skip-next" size={28} color={iconOn} />
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 26,
    paddingVertical: 6,
  },
  sideBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    ...PraaniTheme.shadowCard,
  },
  sideBtnSession: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 2.5,
    ...Platform.select({
      ios: {
        shadowColor: '#EEF3EE',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.12,
        shadowRadius: 8,
      },
      android: { elevation: 4 },
      web: { boxShadow: '0 4px 14px rgba(220,235,225,0.12)' },
      default: {},
    }),
  },
  sidePressed: { opacity: 0.82, transform: [{ scale: 0.96 }] },
  playOuter: {
    width: 72,
    height: 72,
    borderRadius: 36,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: HomeStudioTheme.accentLine,
    ...Platform.select({
      ios: {
        shadowColor: HomeStudioTheme.leaf,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.22,
        shadowRadius: 14,
      },
      android: { elevation: 6 },
      web: { boxShadow: '0 8px 24px rgba(143,209,168,0.22)' },
      default: {},
    }),
  },
  playScaleWrap: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 36,
  },
  playIconOffset: {
    marginLeft: 3,
  },
})
