import AsyncStorage from '@react-native-async-storage/async-storage'
import React, { useCallback, useEffect, useState } from 'react'
import {
  Image,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native'
import { HomeFonts } from '../../constants/HomeTypography'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import { Icon } from '../ui/Icon'

const POSTER = require('../../assets/images/membership/corporate-offer.webp')
const POSTER_RATIO = 972 / 1486

/** Close stays visible, and becomes tappable after this delay — same rhythm as an interstitial ad. */
const CLOSE_AFTER_SEC = 5
/** Let Home paint before the offer covers it. */
const SHOW_AFTER_MS = 1200
const DISMISS_SNOOZE_MS = 24 * 60 * 60 * 1000
const JOIN_SNOOZE_MS = 3 * 24 * 60 * 60 * 1000
const SNOOZE_KEY = 'praani.corporateOffer.snoozeUntil'

type Props = {
  onJoin: () => void
}

async function snoozed(): Promise<boolean> {
  try {
    const raw = await AsyncStorage.getItem(SNOOZE_KEY)
    const until = raw ? Number(raw) : 0
    return Number.isFinite(until) && until > Date.now()
  } catch {
    return false
  }
}

async function snooze(ms: number): Promise<void> {
  try {
    await AsyncStorage.setItem(SNOOZE_KEY, String(Date.now() + ms))
  } catch {
    /* the in-memory close still hides it for this visit */
  }
}

/**
 * Home offer for people who are not members yet.
 * Once a day after a close. Three days after they open corporate membership.
 * Members never see it.
 */
export function CorporateOfferAd({ onJoin }: Props): React.ReactElement | null {
  const { width: windowWidth, height: windowHeight } = useWindowDimensions()
  const [open, setOpen] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(CLOSE_AFTER_SEC)
  const closeAtRef = React.useRef<number | null>(null)
  const canClose = secondsLeft <= 0

  useEffect(() => {
    let cancelled = false
    let showTimer: ReturnType<typeof setTimeout> | undefined
    void snoozed().then((hidden) => {
      if (cancelled || hidden) {
        return
      }
      showTimer = setTimeout(() => {
        if (!cancelled) {
          setOpen(true)
        }
      }, SHOW_AFTER_MS)
    })
    return () => {
      cancelled = true
      if (showTimer) {
        clearTimeout(showTimer)
      }
    }
  }, [])

  useEffect(() => {
    if (!open) {
      return
    }
    if (closeAtRef.current == null) {
      closeAtRef.current = Date.now() + CLOSE_AFTER_SEC * 1000
    }
    const tick = () => {
      const deadline = closeAtRef.current ?? Date.now()
      setSecondsLeft(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)))
    }
    tick()
    const id = setInterval(tick, 250)
    return () => clearInterval(id)
  }, [open])

  const dismiss = useCallback(() => {
    if (!canClose) {
      return
    }
    setOpen(false)
    void snooze(DISMISS_SNOOZE_MS)
  }, [canClose])

  const join = useCallback(() => {
    setOpen(false)
    void snooze(JOIN_SNOOZE_MS)
    onJoin()
  }, [onJoin])

  if (!open) {
    return null
  }

  const maxW = Math.min(windowWidth - 28, 420)
  const maxH = windowHeight * 0.9
  let posterW = maxW
  let posterH = posterW / POSTER_RATIO
  if (posterH > maxH) {
    posterH = maxH
    posterW = posterH * POSTER_RATIO
  }

  return (
    <Modal visible transparent animationType="fade" onRequestClose={dismiss} statusBarTranslucent>
      <View style={styles.backdrop}>
        <View style={[styles.sheet, { width: posterW, height: posterH }]}>
          <Image source={POSTER} style={styles.poster} resizeMode="contain" />
          <Pressable
            onPress={join}
            style={styles.cta}
            accessibilityRole="button"
            accessibilityLabel="Get Corporate Membership"
          />
          <Pressable
            onPress={dismiss}
            disabled={!canClose}
            style={styles.close}
            accessibilityRole="button"
            accessibilityLabel={canClose ? 'Close offer' : `Close in ${secondsLeft} seconds`}
            accessibilityState={{ disabled: !canClose }}
          >
            <View style={styles.closeFace}>
              {canClose ? (
                <Icon name="close" size={18} color={PraaniTheme.ink} />
              ) : (
                <Text style={styles.count}>{secondsLeft}</Text>
              )}
            </View>
          </Pressable>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(20, 28, 24, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
  },
  sheet: {
    position: 'relative',
  },
  poster: {
    width: '100%',
    height: '100%',
  },
  cta: {
    position: 'absolute',
    left: '5%',
    right: '5%',
    top: '85.2%',
    height: '8.2%',
    borderRadius: 28,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as const } : null),
  },
  close: {
    position: 'absolute',
    left: '93%',
    top: '4.7%',
    width: 44,
    height: 44,
    marginLeft: -22,
    marginTop: -22,
    alignItems: 'center',
    justifyContent: 'center',
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as const } : null),
  },
  closeFace: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#14231D',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(220,235,225,0.12)',
  },
  count: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    color: PraaniTheme.ink,
  },
})
