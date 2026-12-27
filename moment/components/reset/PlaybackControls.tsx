/** Shared playback controls for every voice reset: progress, Back 10s, Play/Pause — labelled, 44px+. */
import React from 'react'
import { StyleSheet, View } from 'react-native'
import Svg, { Path, Rect } from 'react-native-svg'
import { PressScale, Text } from '../../../components/ds'
import Theme from '../../../constants/night/theme'

const C = Theme.color
const mmss = (ms: number) => {
  const t = Math.max(0, Math.round(ms / 1000))
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`
}

export function PlaybackControls({
  state,
  pos,
  dur,
  onPause,
  onResume,
  onBack,
}: {
  state: string
  pos: number
  dur: number
  onPause: () => void
  onResume: () => void
  onBack: () => void
}) {
  const paused = state === 'paused'
  const pct = dur > 0 ? Math.min(1, pos / dur) : 0
  return (
    <View style={s.wrap} testID="playback-controls">
      <View
        style={s.track}
        accessibilityRole="progressbar"
        accessibilityLabel="Playback position"
        accessibilityValue={{ min: 0, max: Math.round(dur / 1000), now: Math.round(pos / 1000) }}
        aria-valuemin={0}
        aria-valuemax={Math.round(dur / 1000)}
        aria-valuenow={Math.round(pos / 1000)}
      >
        <View style={[s.fill, { width: `${pct * 100}%` }]} />
      </View>
      <View style={s.times}>
        <Text variant="caption" tone="secondary">
          {mmss(pos)}
        </Text>
        <Text variant="caption" tone="secondary">
          {mmss(dur - pos)} left
        </Text>
      </View>
      <View style={s.row}>
        <View style={s.col}>
          <PressScale
            onPress={onBack}
            accessibilityLabel="Back 10 seconds"
            style={s.ghost}
            testID="player-back10"
          >
            <Svg width={22} height={22} viewBox="0 0 24 24">
              <Path
                d="M11 5 6 9l5 4"
                stroke={C.textPrimary}
                strokeWidth={1.8}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <Path
                d="M6.5 9H14a5 5 0 1 1 0 10h-3"
                stroke={C.textPrimary}
                strokeWidth={1.8}
                fill="none"
                strokeLinecap="round"
              />
            </Svg>
          </PressScale>
          <Text variant="caption" tone="secondary" style={s.lab}>
            Back 10s
          </Text>
        </View>
        <View style={s.col}>
          <PressScale
            onPress={paused ? onResume : onPause}
            accessibilityLabel={paused ? 'Play' : 'Pause'}
            style={s.main}
            testID="player-toggle"
          >
            <Svg width={22} height={22} viewBox="0 0 24 24">
              {paused ? (
                <Path
                  d="M8 5.5v13c0 .7.8 1.1 1.4.7l10-6.5c.5-.3.5-1.1 0-1.4l-10-6.5C8.8 4.4 8 4.8 8 5.5z"
                  fill={C.onAccent}
                />
              ) : (
                <>
                  <Rect x={6.5} y={5} width={3.6} height={14} rx={1.4} fill={C.onAccent} />
                  <Rect x={13.9} y={5} width={3.6} height={14} rx={1.4} fill={C.onAccent} />
                </>
              )}
            </Svg>
          </PressScale>
          <Text variant="caption" tone="secondary" style={s.lab}>
            {paused ? 'Play' : 'Pause'}
          </Text>
        </View>
        <View style={s.col} />
      </View>
    </View>
  )
}

const s = StyleSheet.create({
  wrap: { width: '100%', maxWidth: 340, alignSelf: 'center', marginTop: 24 },
  track: { height: 3, borderRadius: 2, backgroundColor: C.hairline, overflow: 'hidden' },
  fill: { height: 3, backgroundColor: C.textSecondary },
  times: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  row: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-start', marginTop: 16 },
  col: { width: 96, alignItems: 'center' },
  ghost: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  main: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: C.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -8,
  },
  lab: { marginTop: 8 },
})
