import React, { useCallback, useEffect, useId, useRef, useState } from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { HomeFonts } from '../../constants/HomeTypography'
import { Icon } from '../ui/Icon'

type Props = {
  youtubeId: string
  replayNonce: number
  onEnded: () => void
  /** Hide transport while the completed overlay is up. */
  showControls?: boolean
}

const YT_ENDED = 0
const YT_PLAYING = 1
const YT_BUFFERING = 3
const TOP_MASK_PX = 40
const CONTROLS_HIDE_MS = 3000

type YtPlayer = {
  playVideo: () => void
  pauseVideo: () => void
  stopVideo: () => void
  seekTo: (seconds: number, allowSeekAhead: boolean) => void
  getCurrentTime: () => number
  getDuration: () => number
  getPlayerState: () => number
  destroy: () => void
  setSize?: (width: number, height: number) => void
  getIframe?: () => {
    style: {
      pointerEvents: string
      border: string
      position: string
      left: string
      top: string
      width: string
      height: string
      transform: string
      transformOrigin: string
    }
    setAttribute: (name: string, value: string) => void
  }
}

type YtMountEl = {
  id: string
  style: {
    width: string
    height: string
    position?: string
    inset?: string
    overflow?: string
  }
}

type YtPlayerCtor = new (
  el: YtMountEl | string,
  opts: {
    videoId: string
    width: string
    height: string
    host: string
    playerVars: Record<string, string | number>
    events: {
      onReady: () => void
      onStateChange: (event: { data: number }) => void
    }
  }
) => YtPlayer

type HostNode = {
  innerHTML: string
  appendChild: (node: YtMountEl) => void
}

type YtGlobal = {
  YT?: { Player?: YtPlayerCtor }
  onYouTubeIframeAPIReady?: () => void
  document?: {
    createElement: (tag: string) => YtMountEl & { src?: string }
    head: { appendChild: (node: unknown) => void }
    querySelector: (sel: string) => unknown
  }
}

function getYtGlobal(): YtGlobal {
  if (typeof window === 'undefined') {
    return {}
  }
  return window as YtGlobal
}

function loadYtApi(): Promise<YtPlayerCtor> {
  const g = getYtGlobal()
  if (g.YT?.Player) {
    return Promise.resolve(g.YT.Player)
  }
  return new Promise((resolve, reject) => {
    const prev = g.onYouTubeIframeAPIReady
    g.onYouTubeIframeAPIReady = () => {
      prev?.()
      const Player = getYtGlobal().YT?.Player
      if (Player) {
        resolve(Player)
      } else {
        reject(new Error('YouTube API missing Player'))
      }
    }
    const doc = g.document
    if (doc && !doc.querySelector('script[src*="iframe_api"]')) {
      const tag = doc.createElement('script')
      tag.src = 'https://www.youtube.com/iframe_api'
      doc.head.appendChild(tag)
    }
  })
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) {
    return '0:00'
  }
  const total = Math.floor(sec)
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

function lockIframe(player: YtPlayer): void {
  const iframe = player.getIframe?.()
  if (!iframe) {
    return
  }
  iframe.style.pointerEvents = 'none'
  iframe.style.border = '0'
  iframe.style.position = 'absolute'
  iframe.style.left = '0'
  iframe.style.top = '0'
  iframe.style.width = '100%'
  // YouTube still reserves a control band when controls=0 — expand so the frame isn't cropped.
  iframe.style.height = '122%'
  iframe.style.transform = 'translateY(-11%)'
  iframe.style.transformOrigin = 'center top'
  iframe.setAttribute('tabindex', '-1')
  iframe.setAttribute('allowfullscreen', 'false')
}

function fitPlayerHost(target: YtMountEl): void {
  target.style.position = 'absolute'
  target.style.inset = '0'
  target.style.width = '100%'
  target.style.height = '100%'
  target.style.overflow = 'hidden'
}

/**
 * Native-feeling in-app player. YouTube chrome is hidden; we drive the iframe
 * with playVideo / pauseVideo / seekTo / stopVideo.
 */
export function GuidedYoutubePlayer({
  youtubeId,
  replayNonce,
  onEnded,
  showControls = true,
}: Props): React.ReactElement {
  const frameId = useId().replace(/:/g, '')
  const hostId = `guided-yt-${frameId}`
  const wrapperRef = useRef<HostNode | null>(null)
  const playerRef = useRef<YtPlayer | null>(null)
  const frameSizeRef = useRef({ width: 0, height: 0 })
  const endedRef = useRef(onEnded)
  endedRef.current = onEnded
  const barWidthRef = useRef(1)
  const seekingRef = useRef(false)
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const [playerState, setPlayerState] = useState(-1)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [controlsVisible, setControlsVisible] = useState(true)

  const isPlaying = playerState === YT_PLAYING || playerState === YT_BUFFERING
  const progress = duration > 0 ? Math.min(1, Math.max(0, currentTime / duration)) : 0

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current)
      hideTimerRef.current = null
    }
  }, [])

  const scheduleHideControls = useCallback(() => {
    clearHideTimer()
    if (!isPlaying || seekingRef.current) {
      return
    }
    hideTimerRef.current = setTimeout(() => {
      setControlsVisible(false)
    }, CONTROLS_HIDE_MS)
  }, [clearHideTimer, isPlaying])

  const revealControls = useCallback(() => {
    setControlsVisible(true)
    scheduleHideControls()
  }, [scheduleHideControls])

  useEffect(() => {
    if (isPlaying) {
      scheduleHideControls()
    } else {
      clearHideTimer()
      setControlsVisible(true)
    }
  }, [isPlaying, scheduleHideControls, clearHideTimer])

  useEffect(() => {
    setControlsVisible(true)
    clearHideTimer()
  }, [youtubeId, replayNonce, clearHideTimer])

  useEffect(() => clearHideTimer, [clearHideTimer])

  const syncTime = useCallback(() => {
    const player = playerRef.current
    if (!player || seekingRef.current) {
      return
    }
    try {
      const t = player.getCurrentTime()
      const d = player.getDuration()
      if (typeof t === 'number' && Number.isFinite(t)) {
        setCurrentTime(t)
      }
      if (typeof d === 'number' && d > 0) {
        setDuration(d)
      }
    } catch {
      // Player not ready
    }
  }, [])

  useEffect(() => {
    if (Platform.OS !== 'web') {
      return
    }

    let cancelled = false
    let poll: ReturnType<typeof setInterval> | undefined
    let player: YtPlayer | null = null

    setPlayerState(-1)
    setCurrentTime(0)
    setDuration(0)

    const origin =
      typeof window !== 'undefined'
        ? (window as { location?: { origin?: string } }).location?.origin
        : ''
    const wrapper = wrapperRef.current

    loadYtApi()
      .then((Player) => {
        if (cancelled) {
          return
        }
        const doc = getYtGlobal().document
        if (!doc || !wrapper) {
          return
        }
        wrapper.innerHTML = ''
        const target = doc.createElement('div')
        target.id = hostId
        target.style.width = '100%'
        target.style.height = '100%'
        fitPlayerHost(target)
        wrapper.appendChild(target)

        player = new Player(target, {
          videoId: youtubeId,
          width: '100%',
          height: '100%',
          host: 'https://www.youtube-nocookie.com',
          playerVars: {
            controls: 0,
            modestbranding: 1,
            rel: 0,
            showinfo: 0,
            fs: 0,
            iv_load_policy: 3,
            disablekb: 1,
            cc_load_policy: 0,
            playsinline: 1,
            autoplay: 0,
            origin: origin || '',
          },
          events: {
            onReady: () => {
              if (cancelled || !player) {
                return
              }
              lockIframe(player)
              playerRef.current = player
              const { width, height } = frameSizeRef.current
              if (width > 0 && height > 0) {
                try {
                  player.setSize?.(width, height)
                } catch {
                  // ignore
                }
              }
              try {
                const d = player.getDuration()
                if (typeof d === 'number' && d > 0) {
                  setDuration(d)
                }
              } catch {
                // ignore
              }
            },
            onStateChange: (event) => {
              if (cancelled) {
                return
              }
              setPlayerState(event.data)
              if (event.data === YT_ENDED) {
                try {
                  player?.stopVideo()
                } catch {
                  // ignore
                }
                endedRef.current()
              }
              syncTime()
            },
          },
        })
        playerRef.current = player
        poll = setInterval(syncTime, 250)
      })
      .catch(() => {
        // API failed to load; iframe host stays empty
      })

    return () => {
      cancelled = true
      if (poll) {
        clearInterval(poll)
      }
      playerRef.current = null
      try {
        player?.destroy()
      } catch {
        // ignore
      }
      if (wrapper) {
        wrapper.innerHTML = ''
      }
    }
  }, [youtubeId, replayNonce, hostId, syncTime])

  const togglePlay = () => {
    const player = playerRef.current
    if (!player) {
      return
    }
    if (isPlaying) {
      player.pauseVideo()
      setPlayerState(2)
      clearHideTimer()
      setControlsVisible(true)
    } else {
      player.playVideo()
      setPlayerState(YT_PLAYING)
      revealControls()
    }
  }

  const onVideoTap = () => {
    if (!isPlaying) {
      togglePlay()
      return
    }
    if (controlsVisible) {
      clearHideTimer()
      setControlsVisible(false)
    } else {
      revealControls()
    }
  }

  const onControlPress = (action: () => void) => {
    action()
    revealControls()
  }

  const seekTo = (seconds: number) => {
    const player = playerRef.current
    const next = Math.max(0, duration > 0 ? Math.min(duration, seconds) : Math.max(0, seconds))
    player?.seekTo(next, true)
    setCurrentTime(next)
  }

  const skip = (delta: number) => {
    seekTo(currentTime + delta)
  }

  const stop = () => {
    playerRef.current?.stopVideo()
    setPlayerState(2)
    setCurrentTime(0)
    clearHideTimer()
    setControlsVisible(true)
  }

  const onSeekBar = (locationX: number) => {
    if (duration <= 0) {
      return
    }
    const ratio = Math.min(1, Math.max(0, locationX / barWidthRef.current))
    seekTo(ratio * duration)
  }

  if (Platform.OS !== 'web') {
    return (
      <View style={styles.fallback}>
        <Text style={styles.fallbackText}>Guided video plays in the web app / PWA.</Text>
      </View>
    )
  }

  return (
    <View
      style={styles.frame}
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout
        if (width <= 0 || height <= 0) {
          return
        }
        frameSizeRef.current = { width: Math.round(width), height: Math.round(height) }
        try {
          playerRef.current?.setSize?.(Math.round(width), Math.round(height))
        } catch {
          // Player not ready yet
        }
      }}
    >
      <View style={styles.videoStage} pointerEvents="none">
        {React.createElement('div', {
          ref: wrapperRef,
          style: {
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            overflow: 'hidden',
          },
        })}
      </View>

      {!isPlaying ? <View style={styles.topMask} pointerEvents="none" /> : null}

      {showControls ? (
        <>
          <Pressable
            style={styles.tapLayer}
            onPress={onVideoTap}
            accessibilityRole="button"
            accessibilityLabel={
              isPlaying ? (controlsVisible ? 'Hide controls' : 'Show controls') : 'Play'
            }
          />

          {!isPlaying ? (
            <View style={styles.centerPlay} pointerEvents="none">
              <View style={styles.centerPlayWell}>
                <Icon name="play" size={28} color="#FFFFFF" />
              </View>
            </View>
          ) : null}

          {controlsVisible ? (
            <View style={styles.dock} pointerEvents="box-none">
              <View style={styles.progressRow}>
                <Text style={styles.time}>{formatTime(currentTime)}</Text>
                <Pressable
                  style={styles.barHit}
                  onLayout={(e) => {
                    barWidthRef.current = e.nativeEvent.layout.width || 1
                  }}
                  onPressIn={(e) => {
                    seekingRef.current = true
                    clearHideTimer()
                    setControlsVisible(true)
                    onSeekBar(e.nativeEvent.locationX)
                  }}
                  onPress={(e) => onSeekBar(e.nativeEvent.locationX)}
                  onTouchMove={(e) => {
                    if (!seekingRef.current) {
                      return
                    }
                    const ne = e.nativeEvent as {
                      locationX?: number
                      touches?: Array<{ locationX: number }>
                    }
                    onSeekBar(ne.touches?.[0]?.locationX ?? ne.locationX ?? 0)
                  }}
                  onPressOut={() => {
                    seekingRef.current = false
                    scheduleHideControls()
                  }}
                  accessibilityRole="adjustable"
                  accessibilityLabel="Seek"
                >
                  <View style={styles.barTrack}>
                    <View style={[styles.barFill, { width: `${progress * 100}%` }]} />
                    <View style={[styles.barKnob, { left: `${progress * 100}%` }]} />
                  </View>
                </Pressable>
                <Text style={styles.time}>{formatTime(duration)}</Text>
              </View>

              <View style={styles.transport}>
                <Pressable
                  onPress={() => onControlPress(() => skip(-10))}
                  style={styles.iconBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Back 10 seconds"
                >
                  <Icon name="replay-10" size={20} color="#FFFFFF" />
                  <Text style={styles.skipNum}>10</Text>
                </Pressable>
                <Pressable
                  onPress={() => onControlPress(togglePlay)}
                  style={styles.playBtn}
                  accessibilityRole="button"
                  accessibilityLabel={isPlaying ? 'Pause' : 'Play'}
                >
                  <Icon name={isPlaying ? 'pause' : 'play'} size={22} color="#0A0B14" />
                </Pressable>
                <Pressable
                  onPress={() => onControlPress(() => skip(10))}
                  style={styles.iconBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Forward 10 seconds"
                >
                  <Icon name="forward-10" size={20} color="#FFFFFF" />
                  <Text style={styles.skipNum}>10</Text>
                </Pressable>
                <Pressable
                  onPress={() => onControlPress(stop)}
                  style={styles.iconBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Stop"
                >
                  <Icon name="stop" size={18} color="#FFFFFF" />
                </Pressable>
              </View>
            </View>
          ) : null}
        </>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  frame: {
    position: 'relative',
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#000',
    borderRadius: 16,
    overflow: 'hidden',
  },
  videoStage: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1,
  },
  topMask: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: TOP_MASK_PX,
    backgroundColor: '#000',
    zIndex: 8,
  },
  tapLayer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 4,
  },
  centerPlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerPlayWell: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 4,
  },
  dock: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 7,
    paddingHorizontal: 12,
    paddingBottom: 10,
    paddingTop: 20,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  time: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    color: 'rgba(255,255,255,0.8)',
    minWidth: 36,
  },
  barHit: {
    flex: 1,
    height: 22,
    justifyContent: 'center',
  },
  barTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.22)',
    overflow: 'visible',
  },
  barFill: {
    height: 4,
    borderRadius: 2,
    backgroundColor: '#5CE1E6',
  },
  barKnob: {
    position: 'absolute',
    top: -4,
    width: 12,
    height: 12,
    marginLeft: -6,
    borderRadius: 6,
    backgroundColor: '#FFFFFF',
  },
  transport: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
    marginTop: 8,
  },
  iconBtn: {
    minWidth: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipNum: {
    fontFamily: HomeFonts.bold,
    fontSize: 9,
    color: 'rgba(255,255,255,0.85)',
    marginTop: -2,
  },
  playBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#5CE1E6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallback: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#0C101A',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  fallbackText: {
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
  },
})
