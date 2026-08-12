import React from 'react'
import { StyleSheet, useWindowDimensions, View } from 'react-native'
import { GuidedSessionTheme } from '../../constants/GuidedSessionTheme'
import { GuidedYoutubePlayer } from './GuidedYoutubePlayer'

type Props = {
  youtubeId: string
  replayNonce: number
  onEnded: () => void
  showControls: boolean
  /** Psych Hub series only — leave unset for all other libraries. */
  playbackStartSec?: number
  playbackEndPadSec?: number
}

export function GuidedVideoStage({
  youtubeId,
  replayNonce,
  onEnded,
  showControls,
  playbackStartSec = 0,
  playbackEndPadSec = 0,
}: Props): React.ReactElement {
  const { width: screenW } = useWindowDimensions()
  const playerWidth = Math.min(screenW - 32, GuidedSessionTheme.playerMaxWidth)

  return (
    <View style={styles.centerZone}>
      <View style={[styles.playerHost, { width: playerWidth }]}>
        <GuidedYoutubePlayer
          youtubeId={youtubeId}
          replayNonce={replayNonce}
          onEnded={onEnded}
          showControls={showControls}
          playbackStartSec={playbackStartSec}
          playbackEndPadSec={playbackEndPadSec}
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
  playerHost: {
    borderRadius: GuidedSessionTheme.stageRadius,
    overflow: 'hidden',
    backgroundColor: '#000',
  },
})
