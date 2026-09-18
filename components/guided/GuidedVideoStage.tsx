import React from 'react'
import { Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native'
import { GuidedSessionTheme } from '../../constants/GuidedSessionTheme'
import { HabitTheme } from '../../constants/HabitTheme'
import { HomeFonts } from '../../constants/HomeTypography'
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
    : Math.min(screenW - 32, GuidedSessionTheme.playerMaxWidth)

  return (
    <View style={[styles.centerZone, fillScreen && styles.centerZoneFill]}>
      <View style={[styles.column, { width: playerWidth }, fillScreen && styles.columnFill]}>
        {onFullscreen && !fillScreen ? (
          <Pressable
            onPress={onFullscreen}
            accessibilityRole="button"
            accessibilityLabel="Fullscreen"
            style={styles.fullscreenBtn}
          >
            <Icon name="expand-outline" size={16} color={HabitTheme.text} />
            <Text style={styles.fullscreenBtnText}>Fullscreen</Text>
          </Pressable>
        ) : null}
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
        </View>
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
  column: {
    alignItems: 'flex-end',
    maxWidth: '100%',
  },
  columnFill: {
    flex: 1,
    alignItems: 'stretch',
  },
  fullscreenBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 8,
    backgroundColor: 'rgba(255,251,246,0.92)',
    borderWidth: 1,
    borderColor: GuidedSessionTheme.surfaceBorder,
  },
  fullscreenBtnText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: HabitTheme.text,
  },
  playerHost: {
    width: '100%',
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
