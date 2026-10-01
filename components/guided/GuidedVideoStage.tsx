import React from 'react'
import { Platform, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native'
import { GuidedSessionTheme } from '../../constants/GuidedSessionTheme'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import { Icon } from '../ui/Icon'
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
  onFullscreen?: () => void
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
  onFullscreen,
}: Props): React.ReactElement {
  const { width: screenW, height: screenH } = useWindowDimensions()
  const playerWidth = fillScreen
    ? screenW
    : Math.min(screenW - 24, GuidedSessionTheme.playerMaxWidth)

  return (
    <View style={[styles.centerZone, fillScreen && styles.centerZoneFill]}>
      <View style={[styles.column, { width: playerWidth }, fillScreen && styles.columnFill]}>
        <View
          style={[
            styles.playerHost,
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
          {onFullscreen && !fillScreen ? (
            <Pressable
              onPress={onFullscreen}
              accessibilityRole="button"
              accessibilityLabel="Fullscreen"
              hitSlop={6}
              style={({ pressed }) => [styles.fullscreenBtn, pressed && styles.fullscreenPressed]}
            >
              <Icon name="expand-outline" size={18} color={PraaniTheme.ink} />
            </Pressable>
          ) : null}
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  centerZone: {
    flex: 1,
    width: '100%',
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 16,
    paddingHorizontal: 12,
    minHeight: 0,
  },
  centerZoneFill: {
    paddingVertical: 0,
    paddingHorizontal: 0,
  },
  column: {
    alignItems: 'stretch',
    maxWidth: '100%',
  },
  columnFill: {
    flex: 1,
    alignItems: 'stretch',
  },
  fullscreenBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 12,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: 'rgba(26, 43, 37, 0.22)',
    ...Platform.select({
      ios: {
        shadowColor: '#1A2B25',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.14,
        shadowRadius: 6,
      },
      android: { elevation: 4 },
      web: { boxShadow: '0 2px 10px rgba(26, 43, 37, 0.16)' },
      default: {},
    }),
  },
  fullscreenPressed: { opacity: 0.82 },
  playerHost: {
    width: '100%',
    borderRadius: GuidedSessionTheme.stageRadius,
    overflow: 'hidden',
    backgroundColor: 'rgba(11, 20, 18, 0.92)',
    maxWidth: '100%',
    ...Platform.select({
      ios: {
        shadowColor: '#1A2B25',
        shadowOffset: { width: 0, height: 14 },
        shadowOpacity: 0.28,
        shadowRadius: 28,
      },
      android: { elevation: 10 },
      web: { boxShadow: '0 18px 48px rgba(11, 20, 18, 0.32)' },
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
