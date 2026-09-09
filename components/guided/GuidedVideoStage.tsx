import React from 'react'
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native'
import { GuidedSessionTheme } from '../../constants/GuidedSessionTheme'
import { GuidedYoutubePlayer } from './GuidedYoutubePlayer'

type Props = {
  youtubeId: string
  replayNonce: number
  onEnded: () => void
  showControls: boolean
  /** Psych Hub series / desk yoga clips. */
  playbackStartSec?: number
  playbackEndPadSec?: number
  playbackEndAtSec?: number
  /** Landscape fullscreen — edge-to-edge player. */
  fillScreen?: boolean
}

export function GuidedVideoStage({
  youtubeId,
  replayNonce,
  onEnded,
  showControls,
  playbackStartSec = 0,
  playbackEndPadSec = 0,
  playbackEndAtSec = 0,
  fillScreen = false,
}: Props): React.ReactElement {
  const { width: screenW, height: screenH } = useWindowDimensions()
  const playerWidth = fillScreen
    ? screenW
    : Math.min(screenW - 32, GuidedSessionTheme.playerMaxWidth)

  return (
    <View style={[styles.centerZone, fillScreen && styles.centerZoneFill]}>
      <View
        style={[
          styles.playerHost,
          { width: playerWidth },
          fillScreen && styles.playerHostFill,
          fillScreen && { height: screenH },
        ]}
      >
        <GuidedYoutubePlayer
          youtubeId={youtubeId}
          replayNonce={replayNonce}
          onEnded={onEnded}
          showControls={showControls}
          playbackStartSec={playbackStartSec}
          playbackEndPadSec={playbackEndPadSec}
          playbackEndAtSec={playbackEndAtSec}
          fillScreen={fillScreen}
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  centerZone: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    minHeight: 0,
  },
  centerZoneFill: {
    paddingVertical: 0,
    paddingHorizontal: 0,
  },
  playerHost: {
    borderRadius: GuidedSessionTheme.stageRadius,
    overflow: 'hidden',
    backgroundColor: 'rgba(26, 43, 37, 0.88)',
    maxWidth: '100%',
    ...Platform.select({
      ios: {
        shadowColor: '#1A2B25',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.22,
        shadowRadius: 24,
      },
      android: { elevation: 8 },
      web: { boxShadow: '0 14px 40px rgba(26, 43, 37, 0.22)' },
      default: {},
    }),
  },
  playerHostFill: {
    borderRadius: 0,
    height: '100%',
    maxHeight: '100%',
    backgroundColor: '#0B1412',
    ...Platform.select({
      ios: { shadowOpacity: 0 },
      android: { elevation: 0 },
      web: { boxShadow: 'none' },
      default: {},
    }),
  },
})
