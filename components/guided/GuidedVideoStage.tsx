import React from 'react'
import { StyleSheet, useWindowDimensions, View } from 'react-native'
import { GuidedSessionTheme } from '../../constants/GuidedSessionTheme'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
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
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  centerZoneFill: {
    paddingVertical: 0,
    paddingHorizontal: 0,
  },
  playerHost: {
    borderRadius: GuidedSessionTheme.stageRadius,
    overflow: 'hidden',
    backgroundColor: PraaniTheme.canvas,
  },
  playerHostFill: {
    borderRadius: 0,
    height: '100%',
    maxHeight: '100%',
  },
})
