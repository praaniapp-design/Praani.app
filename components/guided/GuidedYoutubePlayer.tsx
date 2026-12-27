import React, { useCallback, useEffect, useId, useRef, useState } from 'react'
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { GuidedSessionTheme } from '../../constants/GuidedSessionTheme'
import { PraaniTheme } from '../../constants/night/HomeStudioTheme'
import { GuidedVideoBrandPoster } from './GuidedVideoBrandPoster'
import { GuidedVideoChromeShields } from './GuidedVideoChromeShields'
import { GuidedVideoTransport } from './GuidedVideoTransport'

type Props = {
  youtubeId: string
  replayNonce: number
  onEnded: () => void
  /** Hide transport while the completed overlay is up. */
  showControls?: boolean
  /** Psych Hub series only — leave unset for all other libraries. */
  playbackStartSec?: number
  playbackEndPadSec?: number
  /** Absolute stop time (desk yoga clips). 0 = unused. */
  playbackEndAtSec?: number
  /** Edge-to-edge layout for landscape fullscreen. */
  fillScreen?: boolean
}

const YT_ENDED = 0
const YT_PLAYING = 1
const YT_BUFFERING = 3
const CONTROLS_HIDE_MS = GuidedSessionTheme.controlsHideMs
const SHIELD_HOLD_MS = GuidedSessionTheme.chromeShieldHoldMs
const SHIELD_FIRST_PLAY_HOLD_MS = GuidedSessionTheme.chromeShieldFirstPlayHoldMs
const SHIELD_FADE_MS = GuidedSessionTheme.chromeShieldFadeMs
const SEEK_SHIELD_HOLD_MS = GuidedSessionTheme.chromeShieldHoldMs

type YtPlayer = {
  playVideo: () => void
  pauseVideo: () => void
  stopVideo: () => void
  seekTo: (seconds: number, allowSeekAhead: boolean) => void
  getCurrentTime: () => number
  getDuration: () => number
  getPlayerState: () => number
  mute: () => void
  unMute: () => void
  isMuted: () => boolean
  setVolume: (volume: number) => void
  getVolume: () => number
  destroy: () => void
  unloadModule?: (moduleName: string) => void
  setOption?: (module: string, option: string, value: unknown) => void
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
      objectFit?: string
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
  iframe.style.height = '100%'
  iframe.style.transform = 'none'
  iframe.style.objectFit = 'contain'
  iframe.setAttribute('tabindex', '-1')
  iframe.setAttribute('allowfullscreen', 'false')
}

/** Turn off YouTube auto-generated on-screen subtitles (ASR). */
function suppressAutoSubtitles(player: YtPlayer): void {
  try {
    player.unloadModule?.('captions')
  } catch {
    // ignore
  }
  try {
    player.setOption?.('captions', 'track', {})
  } catch {
    // ignore
  }
}

function applyPlayerVolume(player: YtPlayer, volume: number, muted: boolean): void {
  try {
    player.setVolume(Math.min(100, Math.max(0, volume)))
    if (muted || volume <= 0) {
      player.mute()
    } else {
      player.unMute()
    }
  } catch {
    // Player not ready
  }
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
  playbackStartSec = 0,
  playbackEndPadSec = 0,
  playbackEndAtSec = 0,
  fillScreen = false,
}: Props): React.ReactElement {
  const frameId = useId().replace(/:/g, '')
  const hostId = `guided-yt-${frameId}`
  const wrapperRef = useRef<HostNode | null>(null)
  const playerRef = useRef<YtPlayer | null>(null)
  const frameSizeRef = useRef({ width: 0, height: 0 })
  const endedRef = useRef(onEnded)
  endedRef.current = onEnded
  const endedFiredRef = useRef(false)
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const shieldReleaseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const shieldFadeRef = useRef<Animated.CompositeAnimation | null>(null)
  const shieldOpacity = useRef(new Animated.Value(0)).current
  const firstPlayShieldRef = useRef(false)
  const pendingIntroCoverRef = useRef(false)
  const introUntilRef = useRef(0)
  const startSecRef = useRef(Math.max(0, playbackStartSec))
  const endPadRef = useRef(Math.max(0, playbackEndPadSec))
  const endAtRef = useRef(Math.max(0, playbackEndAtSec))
  startSecRef.current = Math.max(0, playbackStartSec)
  endPadRef.current = Math.max(0, playbackEndPadSec)
  endAtRef.current = Math.max(0, playbackEndAtSec)

  const [playerState, setPlayerState] = useState(-1)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [controlsVisible, setControlsVisible] = useState(true)
  const [hasStarted, setHasStarted] = useState(false)
  const [loadApiError, setLoadApiError] = useState(false)
  const [volume, setVolume] = useState(80)
  const [muted, setMuted] = useState(false)
  const volumeRef = useRef(80)
  const mutedRef = useRef(false)
  volumeRef.current = volume
  mutedRef.current = muted

  const isPlaying = playerState === YT_PLAYING || playerState === YT_BUFFERING
  const showBrandPoster = !hasStarted
  const startSec = Math.max(0, playbackStartSec)
  const endPad = Math.max(0, playbackEndPadSec)
  const endAt = Math.max(0, playbackEndAtSec)
  const hasTrim = startSec > 0 || endPad > 0 || endAt > 0
  const effectiveDuration =
    endAt > startSec
      ? endAt - startSec
      : duration > 0
      ? Math.max(0, duration - startSec - endPad)
      : 0
  const displayTime = hasTrim ? Math.max(0, currentTime - startSec) : currentTime
  const progress =
    effectiveDuration > 0
      ? Math.min(1, Math.max(0, displayTime / effectiveDuration))
      : duration > 0
      ? Math.min(1, Math.max(0, currentTime / duration))
      : 0

  const fireEnded = useCallback(() => {
    if (endedFiredRef.current) {
      return
    }
    endedFiredRef.current = true
    try {
      playerRef.current?.pauseVideo()
    } catch {
      // ignore
    }
    endedRef.current()
  }, [])

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current)
      hideTimerRef.current = null
    }
  }, [])

  const cancelShieldRelease = useCallback(() => {
    if (shieldReleaseTimerRef.current) {
      clearTimeout(shieldReleaseTimerRef.current)
      shieldReleaseTimerRef.current = null
    }
    shieldFadeRef.current?.stop()
    shieldFadeRef.current = null
  }, [])

  const showChromeShields = useCallback(() => {
    // Never cancel the first-play YouTube-title cover if it is still running.
    if (Date.now() < introUntilRef.current) {
      shieldOpacity.setValue(1)
      return
    }
    cancelShieldRelease()
    shieldOpacity.setValue(1)
  }, [cancelShieldRelease, shieldOpacity])

  const releaseChromeShields = useCallback(
    (holdMs: number = SHIELD_HOLD_MS) => {
      cancelShieldRelease()
      shieldReleaseTimerRef.current = setTimeout(() => {
        shieldFadeRef.current = Animated.timing(shieldOpacity, {
          toValue: 0,
          duration: SHIELD_FADE_MS,
          useNativeDriver: true,
        })
        shieldFadeRef.current.start(() => {
          shieldFadeRef.current = null
        })
      }, holdMs)
    },
    [cancelShieldRelease, shieldOpacity]
  )

  const startIntroCover = useCallback(() => {
    introUntilRef.current = Date.now() + SHIELD_FIRST_PLAY_HOLD_MS
    cancelShieldRelease()
    shieldOpacity.setValue(1)
    releaseChromeShields(SHIELD_FIRST_PLAY_HOLD_MS)
  }, [cancelShieldRelease, releaseChromeShields, shieldOpacity])
  const startIntroCoverRef = useRef(startIntroCover)
  startIntroCoverRef.current = startIntroCover

  const scheduleHideControls = useCallback(() => {
    clearHideTimer()
    if (!isPlaying) {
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
    setHasStarted(false)
    firstPlayShieldRef.current = false
    pendingIntroCoverRef.current = false
    introUntilRef.current = 0
    endedFiredRef.current = false
    clearHideTimer()
    cancelShieldRelease()
    shieldOpacity.setValue(0)
  }, [youtubeId, replayNonce, clearHideTimer, cancelShieldRelease, shieldOpacity])

  useEffect(() => {
    return () => {
      clearHideTimer()
      cancelShieldRelease()
    }
  }, [clearHideTimer, cancelShieldRelease])

  useEffect(() => {
    if (!hasStarted || showBrandPoster) {
      return
    }
    if (Date.now() < introUntilRef.current) {
      shieldOpacity.setValue(1)
      return
    }
    if (!isPlaying) {
      showChromeShields()
      return
    }
    showChromeShields()
    releaseChromeShields(SHIELD_HOLD_MS)
  }, [
    hasStarted,
    showBrandPoster,
    isPlaying,
    showChromeShields,
    releaseChromeShields,
    shieldOpacity,
  ])

  const syncTime = useCallback(() => {
    const player = playerRef.current
    if (!player) {
      return
    }
    try {
      const t = player.getCurrentTime()
      const d = player.getDuration()
      if (typeof d === 'number' && d > 0) {
        setDuration(d)
      }
      if (typeof t === 'number' && Number.isFinite(t)) {
        setCurrentTime(t)
        const stopAt = endAtRef.current
        const pad = endPadRef.current
        if (stopAt > 0 && t >= stopAt) {
          fireEnded()
        } else if (pad > 0 && typeof d === 'number' && d > pad && t >= d - pad) {
          fireEnded()
        }
      }
    } catch {
      // Player not ready
    }
  }, [fireEnded])

  useEffect(() => {
    if (Platform.OS !== 'web') {
      return
    }

    let cancelled = false
    let poll: ReturnType<typeof setInterval> | undefined
    let captionGuard: ReturnType<typeof setInterval> | undefined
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
            /** Never auto-show YouTube captions / auto-subtitles. */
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
              suppressAutoSubtitles(player)
              playerRef.current = player
              applyPlayerVolume(player, volumeRef.current, mutedRef.current)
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
              // Auto-subs often reappear when playback starts — suppress again.
              if (event.data === YT_PLAYING || event.data === YT_BUFFERING || event.data === 2) {
                suppressAutoSubtitles(player!)
              }
              if (
                pendingIntroCoverRef.current &&
                (event.data === YT_PLAYING || event.data === YT_BUFFERING)
              ) {
                pendingIntroCoverRef.current = false
                startIntroCoverRef.current()
              }
              if (event.data === YT_ENDED) {
                try {
                  player?.stopVideo()
                } catch {
                  // ignore
                }
                fireEnded()
              }
              syncTime()
            },
          },
        })
        playerRef.current = player
        poll = setInterval(syncTime, 250)
        captionGuard = setInterval(() => {
          if (playerRef.current) {
            suppressAutoSubtitles(playerRef.current)
          }
        }, 2000)
      })
      .catch(() => {
        if (!cancelled) {
          setLoadApiError(true)
        }
      })

    return () => {
      cancelled = true
      if (poll) {
        clearInterval(poll)
      }
      if (captionGuard) {
        clearInterval(captionGuard)
      }
      playerRef.current = null
      try {
        player?.stopVideo()
      } catch {
        // ignore
      }
      try {
        player?.mute()
      } catch {
        // ignore
      }
      try {
        player?.destroy()
      } catch {
        // ignore
      }
      if (wrapper) {
        wrapper.innerHTML = ''
      }
    }
  }, [youtubeId, replayNonce, hostId, syncTime, fireEnded])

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
      showChromeShields()
    } else {
      const isFirstPlay = !hasStarted
      if (isFirstPlay) {
        pendingIntroCoverRef.current = true
        firstPlayShieldRef.current = true
        endedFiredRef.current = false
        startIntroCover()
        if (startSec > 0) {
          try {
            player.seekTo(startSec, true)
            setCurrentTime(startSec)
          } catch {
            // ignore
          }
        }
      }
      showChromeShields()
      setHasStarted(true)
      player.playVideo()
      setPlayerState(YT_PLAYING)
      revealControls()
    }
  }

  const onVideoTap = () => {
    if (!isPlaying) {
      revealControls()
      return
    }
    if (controlsVisible) {
      clearHideTimer()
      setControlsVisible(false)
    } else {
      revealControls()
    }
  }

  const seekTo = (seconds: number) => {
    const player = playerRef.current
    const minT = startSec
    const maxT =
      endAt > startSec
        ? endAt
        : duration > 0
        ? Math.max(minT, duration - endPad)
        : Math.max(minT, seconds)
    const next = Math.min(maxT, Math.max(minT, seconds))
    player?.seekTo(next, true)
    setCurrentTime(next)
  }

  const skip = (delta: number) => {
    if (Date.now() < introUntilRef.current) {
      shieldOpacity.setValue(1)
    } else if (hasStarted) {
      showChromeShields()
    }
    seekTo(currentTime + delta)
    revealControls()
    if (hasStarted && isPlaying && Date.now() >= introUntilRef.current) {
      releaseChromeShields(SEEK_SHIELD_HOLD_MS)
    }
  }

  const toggleMute = () => {
    const nextMuted = !muted
    const nextVolume = nextMuted ? volume : Math.max(volume, 10)
    setMuted(nextMuted)
    if (!nextMuted && volume <= 0) {
      setVolume(nextVolume)
    }
    const player = playerRef.current
    if (player) {
      applyPlayerVolume(player, nextMuted ? volume : nextVolume, nextMuted)
    }
    revealControls()
  }

  const setPlayerVolume = (next: number) => {
    const clamped = Math.min(100, Math.max(0, next))
    const nextMuted = clamped <= 0
    setVolume(clamped)
    setMuted(nextMuted)
    const player = playerRef.current
    if (player) {
      applyPlayerVolume(player, clamped, nextMuted)
    }
    revealControls()
  }

  const seekByRatio = (ratio: number) => {
    const span = hasTrim ? effectiveDuration : duration
    if (span <= 0) {
      return
    }
    const target = (hasTrim ? startSec : 0) + span * Math.min(1, Math.max(0, ratio))
    if (hasStarted) {
      if (Date.now() < introUntilRef.current) {
        shieldOpacity.setValue(1)
      } else {
        showChromeShields()
      }
    }
    seekTo(target)
    revealControls()
    if (hasStarted && isPlaying && Date.now() >= introUntilRef.current) {
      releaseChromeShields(SEEK_SHIELD_HOLD_MS)
    }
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
      style={[styles.frame, fillScreen && styles.frameFill]}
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
      <View style={[styles.videoStage, showBrandPoster && styles.videoHidden]} pointerEvents="none">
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

      {loadApiError ? (
        <View style={styles.loadError} pointerEvents="none">
          <Text style={styles.loadErrorText}>
            Video player could not load. Check your connection and try again.
          </Text>
        </View>
      ) : null}

      <GuidedVideoBrandPoster visible={showBrandPoster} />

      <GuidedVideoChromeShields opacity={shieldOpacity} />

      {showControls ? (
        <>
          <Pressable
            style={styles.tapLayer}
            onPress={onVideoTap}
            accessibilityRole="button"
            accessibilityLabel={
              isPlaying ? (controlsVisible ? 'Hide controls' : 'Show controls') : 'Show controls'
            }
          />

          {controlsVisible ? (
            <View style={styles.dock} pointerEvents="box-none">
              <GuidedVideoTransport
                isPlaying={isPlaying}
                currentTime={formatTime(hasTrim ? displayTime : currentTime)}
                duration={formatTime(hasTrim ? effectiveDuration : duration)}
                progress={progress}
                onPlayPause={togglePlay}
                onBack10={() => skip(-10)}
                onForward10={() => skip(10)}
                onSeekRatio={seekByRatio}
                muted={muted}
                volume={volume}
                onToggleMute={toggleMute}
                onSetVolume={setPlayerVolume}
              />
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
    backgroundColor: PraaniTheme.canvas,
    overflow: 'hidden',
  },
  frameFill: {
    aspectRatio: undefined,
    flex: 1,
    height: '100%',
  },
  videoStage: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1,
  },
  videoHidden: {
    opacity: 0,
  },
  tapLayer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 4,
  },
  dock: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 7,
  },
  fallback: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: PraaniTheme.canvas,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  fallbackText: {
    color: PraaniTheme.sub,
    textAlign: 'center',
  },
  loadError: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(8, 10, 18, 0.72)',
    padding: 24,
    zIndex: 8,
  },
  loadErrorText: {
    color: '#EEF3EE',
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
})
