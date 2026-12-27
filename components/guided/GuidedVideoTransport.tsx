import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { PanResponder, Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { GuidedSessionTheme } from '../../constants/GuidedSessionTheme'
import { PraaniTheme } from '../../constants/night/HomeStudioTheme'
import { NumericFonts } from '../../constants/HomeTypography'
import { Icon } from '../ui/Icon'

type Props = {
  isPlaying: boolean
  currentTime: string
  duration: string
  progress: number
  onPlayPause: () => void
  onBack10: () => void
  onForward10: () => void
  onSeekRatio: (ratio: number) => void
  muted: boolean
  volume: number
  onToggleMute: () => void
  onSetVolume: (volume: number) => void
}

const MINT = GuidedSessionTheme.leaf
const VOLUME_HIDE_MS = 550

export function GuidedVideoTransport({
  isPlaying,
  currentTime,
  duration,
  progress,
  onPlayPause,
  onBack10,
  onForward10,
  onSeekRatio,
  muted,
  volume,
  onToggleMute,
  onSetVolume,
}: Props): React.ReactElement {
  const trackWidthRef = useRef(1)
  const volumeHeightRef = useRef(96)
  const volumeSliderRef = useRef<View>(null)
  const volumeHideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [volumeHover, setVolumeHover] = useState(false)
  const shownVolume = muted ? 0 : volume
  const showVolumeSlider = volumeHover

  const openVolume = () => {
    if (volumeHideTimerRef.current) {
      clearTimeout(volumeHideTimerRef.current)
      volumeHideTimerRef.current = null
    }
    setVolumeHover(true)
  }

  const scheduleCloseVolume = () => {
    if (volumeHideTimerRef.current) {
      clearTimeout(volumeHideTimerRef.current)
    }
    volumeHideTimerRef.current = setTimeout(() => {
      setVolumeHover(false)
      volumeHideTimerRef.current = null
    }, VOLUME_HIDE_MS)
  }

  useEffect(() => {
    return () => {
      if (volumeHideTimerRef.current) {
        clearTimeout(volumeHideTimerRef.current)
      }
    }
  }, [])

  const setVolumeFromPageY = useCallback(
    (pageY: number) => {
      volumeSliderRef.current?.measureInWindow((_x, y, _w, height) => {
        const h = Math.max(1, height)
        volumeHeightRef.current = h
        const ratio = 1 - (pageY - y) / h
        onSetVolume(Math.round(Math.min(1, Math.max(0, ratio)) * 100))
      })
    },
    [onSetVolume]
  )

  const volumePan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (e) => setVolumeFromPageY(e.nativeEvent.pageY),
        onPanResponderMove: (e) => setVolumeFromPageY(e.nativeEvent.pageY),
      }),
    [setVolumeFromPageY]
  )

  return (
    <View style={styles.wrap} pointerEvents="box-none">
      <LinearGradient
        colors={['rgba(5,10,8,0)', 'rgba(5,10,8,0.55)', 'rgba(5,10,8,0.88)']}
        locations={[0, 0.42, 1]}
        style={styles.fade}
        pointerEvents="none"
      />

      <View style={styles.progressBlock}>
        <Text style={styles.time}>{currentTime}</Text>
        <Pressable
          style={styles.seekHit}
          onLayout={(e) => {
            trackWidthRef.current = Math.max(1, e.nativeEvent.layout.width)
          }}
          onPress={(e) => {
            onSeekRatio(e.nativeEvent.locationX / trackWidthRef.current)
          }}
          accessibilityRole="adjustable"
          accessibilityLabel="Seek"
          accessibilityValue={{ now: Math.round(progress * 100), min: 0, max: 100 }}
          aria-valuenow={Math.round(progress * 100)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <View style={styles.barTrack}>
            <View style={[styles.barFill, { width: `${progress * 100}%` }]} />
          </View>
          <View
            pointerEvents="none"
            style={[styles.barThumb, { left: `${Math.min(100, Math.max(0, progress * 100))}%` }]}
          />
        </Pressable>
        <Text style={styles.time}>{duration}</Text>
      </View>

      <View style={styles.transportRow}>
        <View style={styles.centerControls}>
          <Pressable
            onPress={onBack10}
            hitSlop={12}
            style={({ pressed }) => [styles.iconHit, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Back 10 seconds"
          >
            <Icon name="replay-10" size={26} color="#EEF3EE" />
          </Pressable>

          <Pressable
            onPress={onPlayPause}
            style={({ pressed }) => [styles.playRing, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={isPlaying ? 'Pause' : 'Play'}
          >
            <View style={styles.playCore}>
              <Icon
                name={isPlaying ? 'pause' : 'play'}
                size={24}
                color="#0B1411"
                style={!isPlaying ? styles.playIconOffset : undefined}
              />
            </View>
          </Pressable>

          <Pressable
            onPress={onForward10}
            hitSlop={12}
            style={({ pressed }) => [styles.iconHit, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Forward 10 seconds"
          >
            <Icon name="forward-10" size={26} color="#EEF3EE" />
          </Pressable>
        </View>

        <View
          style={styles.soundCluster}
          {...(Platform.OS === 'web'
            ? {
                onMouseEnter: openVolume,
                onMouseLeave: scheduleCloseVolume,
              }
            : {})}
        >
          {showVolumeSlider ? (
            <View style={styles.volumePopover} pointerEvents="auto">
              <View style={styles.volumeBridge} />
              <View
                ref={volumeSliderRef}
                style={styles.volumeSliderHit}
                onLayout={(e) => {
                  volumeHeightRef.current = Math.max(1, e.nativeEvent.layout.height)
                }}
                accessibilityRole="adjustable"
                accessibilityLabel="Volume"
                accessibilityValue={{ now: shownVolume, min: 0, max: 100 }}
                aria-valuenow={shownVolume}
                aria-valuemin={0}
                aria-valuemax={100}
                {...volumePan.panHandlers}
              >
                <View style={styles.volumeTrack}>
                  <View style={[styles.volumeFill, { height: `${shownVolume}%` }]} />
                </View>
                <View
                  pointerEvents="none"
                  style={[
                    styles.volumeThumb,
                    { bottom: `${Math.min(100, Math.max(0, shownVolume))}%` },
                  ]}
                />
              </View>
            </View>
          ) : null}

          <Pressable
            onPress={onToggleMute}
            onLongPress={openVolume}
            delayLongPress={280}
            hitSlop={10}
            style={({ pressed }) => [styles.iconHit, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={muted || volume <= 0 ? 'Unmute' : 'Mute'}
          >
            <Icon
              name={muted || volume <= 0 ? 'volume-mute' : 'volume-high'}
              size={22}
              color="#EEF3EE"
            />
          </Pressable>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    paddingHorizontal: 16,
    paddingBottom: 14,
    paddingTop: 28,
  },
  fade: {
    ...StyleSheet.absoluteFillObject,
  },
  progressBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 18,
  },
  time: {
    fontFamily: NumericFonts.medium,
    fontSize: 14,
    color: 'rgba(238,243,238,0.78)',
    fontVariant: ['tabular-nums'],
    minWidth: 44,
  },
  seekHit: {
    flex: 1,
    height: 22,
    justifyContent: 'center',
    position: 'relative',
  },
  barTrack: {
    height: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(238,243,238,0.22)',
    overflow: 'hidden',
  },
  barFill: {
    height: 4,
    borderRadius: 999,
    backgroundColor: MINT,
  },
  barThumb: {
    position: 'absolute',
    width: 14,
    height: 14,
    marginLeft: -7,
    borderRadius: 7,
    backgroundColor: MINT,
    borderWidth: 2,
    borderColor: MINT,
  },
  transportRow: {
    height: 72,
    position: 'relative',
    justifyContent: 'center',
  },
  centerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 28,
    width: '100%',
  },
  iconHit: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playRing: {
    width: 62,
    height: 62,
    borderRadius: 31,
    borderWidth: 2,
    borderColor: MINT,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: MINT,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.9,
        shadowRadius: 14,
      },
      android: { elevation: 8 },
      web: { boxShadow: `0 0 0 1px ${MINT}, 0 0 14px 3px rgba(143,209,168,0.36)` },
      default: {},
    }),
  },
  playCore: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: MINT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playIconOffset: {
    marginLeft: 3,
  },
  soundCluster: {
    position: 'absolute',
    right: 0,
    top: '50%',
    marginTop: -20,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
    zIndex: 9,
  },
  volumePopover: {
    position: 'absolute',
    bottom: 28,
    alignItems: 'center',
    paddingTop: 12,
    paddingHorizontal: 14,
    paddingBottom: 20,
    borderRadius: 18,
    backgroundColor: 'rgba(5,10,8,0.93)',
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    zIndex: 8,
  },
  volumeBridge: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: -18,
    height: 22,
  },
  volumeSliderHit: {
    width: 36,
    height: 96,
    alignItems: 'center',
    justifyContent: 'flex-end',
    position: 'relative',
    overflow: 'visible',
  },
  volumeTrack: {
    width: 4,
    height: '100%',
    borderRadius: 999,
    backgroundColor: 'rgba(238,243,238,0.22)',
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  volumeFill: {
    width: 4,
    borderRadius: 999,
    backgroundColor: MINT,
  },
  volumeThumb: {
    position: 'absolute',
    left: '50%',
    marginLeft: -8,
    marginBottom: -8,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: MINT,
    borderWidth: 2,
    borderColor: '#0B1411',
    ...Platform.select({
      ios: {
        shadowColor: MINT,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.7,
        shadowRadius: 6,
      },
      web: { boxShadow: '0 0 8px rgba(143,209,168,0.45)' },
      default: {},
    }),
  },
  pressed: {
    opacity: 0.7,
  },
})
