import React, { useRef } from 'react'
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { HomeFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'
import { Icon } from '../ui/Icon'

const PLAY_FILL = PraaniTheme.primary

type Props = {
  paused: boolean
  onTogglePlay: () => void
  onEnd: () => void
}

/** Walk session transport — pause/play center, end on the left. */
export function WalkSessionControls({ paused, onTogglePlay, onEnd }: Props): React.ReactElement {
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
          <Icon name="stop" size={18} color={PraaniTheme.primary} />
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
          <View style={styles.playInner}>
            <Icon
              name={paused ? 'play' : 'pause'}
              size={28}
              color="#FFFFFF"
              style={paused ? styles.playNudge : undefined}
            />
          </View>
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
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderWidth: 1.5,
    borderColor: PraaniTheme.line,
    ...PraaniTheme.shadowCard,
  },
  sidePressed: { opacity: 0.82, transform: [{ scale: 0.96 }] },
  sideCaption: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: PraaniTheme.ink,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  playOuter: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 1,
    borderColor: HomeStudioTheme.accentLine,
    overflow: 'hidden',
    backgroundColor: PLAY_FILL,
    ...Platform.select({
      ios: {
        shadowColor: HomeStudioTheme.leaf,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.22,
        shadowRadius: 14,
      },
      android: { elevation: 6 },
      web: { boxShadow: '0 8px 24px rgba(46, 94, 78, 0.22)' },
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
