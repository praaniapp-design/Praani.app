import React, { useEffect, useState } from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { usePaywall } from './billing/BillingPaywallProvider'
import { Icon } from './ui/Icon'
import { HabitTheme } from '../constants/HabitTheme'
import { HomeFonts } from '../constants/HomeTypography'
import { useAppSelector } from '../hooks/useAppSelector'
import { fetchOwnHeadphoneClaim } from '../services/billing/kitCheckout'
import { openMembershipScreen } from '../services/billing/membershipNav'
import { getSupabase } from '../services/billing/supabase'

const APPEAR_AFTER_MS = 12_000

/** Delayed promo for complimentary Bluetooth headphones. Stays visible until Claim or Close. */
export function HeadphoneClaimBanner() {
  const insets = useSafeAreaInsets()
  const onboardingComplete = useAppSelector((s) => s.mood?.onboardingComplete ?? false)
  const { openPaywall } = usePaywall()
  const [ready, setReady] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const [claimed, setClaimed] = useState(false)

  useEffect(() => {
    if (!onboardingComplete) {
      setReady(false)
      return
    }
    const timer = setTimeout(() => setReady(true), APPEAR_AFTER_MS)
    return () => clearTimeout(timer)
  }, [onboardingComplete])

  useEffect(() => {
    if (!onboardingComplete) return
    void (async () => {
      const supabase = getSupabase()
      if (!supabase) return
      const claim = await fetchOwnHeadphoneClaim(supabase)
      setClaimed(Boolean(claim))
    })()
  }, [onboardingComplete])

  if (!onboardingComplete || !ready || dismissed || claimed) return null

  const onClaim = () => {
    setDismissed(true)
    if (!openMembershipScreen()) openPaywall()
  }

  return (
    <View style={[styles.wrap, { top: insets.top + 8 }]}>
      <View style={styles.card}>
        <View style={styles.photo} accessibilityLabel="Headphone photo">
          <Text style={styles.photoBlank}> </Text>
        </View>
        <View style={styles.copy}>
          <Text style={styles.title}>Claim a free Bluetooth headphone</Text>
          <Text style={styles.body}>Complimentary with yearly membership</Text>
          <Pressable
            style={({ pressed }) => [styles.claimBtn, pressed && styles.pressed]}
            onPress={onClaim}
            accessibilityRole="button"
            accessibilityLabel="Claim"
          >
            <Text style={styles.claimText}>Claim</Text>
          </Pressable>
        </View>
        <Pressable
          style={styles.close}
          onPress={() => setDismissed(true)}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Close"
        >
          <Icon name="close" size={16} color={HabitTheme.textMuted} />
        </Pressable>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 1100,
    ...Platform.select({
      web: { boxShadow: '0 12px 32px rgba(0,0,0,0.45)' },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.28,
        shadowRadius: 16,
        elevation: 12,
      },
    }),
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(14, 42, 36, 0.96)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(74, 222, 128, 0.45)',
    padding: 12,
    paddingRight: 36,
  },
  photo: {
    width: 64,
    height: 64,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: HabitTheme.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoBlank: {
    fontSize: 1,
    color: 'transparent',
  },
  copy: { flex: 1, minWidth: 0, gap: 4 },
  title: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    color: HabitTheme.text,
    letterSpacing: -0.2,
  },
  body: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    lineHeight: 16,
    color: HabitTheme.textMuted,
  },
  claimBtn: {
    alignSelf: 'flex-start',
    marginTop: 4,
    backgroundColor: '#1E6B57',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
  },
  claimText: {
    fontFamily: HomeFonts.bold,
    fontSize: 13,
    color: '#FBF6EC',
  },
  pressed: { opacity: 0.9 },
  close: {
    position: 'absolute',
    top: 8,
    right: 8,
    padding: 4,
  },
})
