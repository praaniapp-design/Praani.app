import React from 'react'
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import {
  MEMBERSHIP_CORPORATE_RUPEES,
  MEMBERSHIP_FULL_RUPEES,
  rupeesForPlan,
} from '../../constants/MembershipPricing'
import type { MembershipPlan } from '../../constants/MembershipPricing'
import { Icon } from '../ui/Icon'

type Props = {
  visible: boolean
  plan: MembershipPlan
  busy?: boolean
  onPay: () => void
  onClose?: () => void
}

const PERKS = [
  'Full yoga, breathe, and listen library for a year',
  'Guided courses after the first lesson',
  'Complimentary Bluetooth headphones for a richer listen',
]

export function SubscriptionPitchSheet({ visible, plan, busy, onPay, onClose }: Props) {
  const corporate = plan === 'annual_corporate'
  const price = rupeesForPlan(plan)
  const perDay = (price / 365).toFixed(0)

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <Text style={styles.eyebrow}>
            {corporate ? 'BANKING & CORPORATE' : 'YEARLY MEMBERSHIP'}
          </Text>
          <Text style={styles.title}>
            {corporate
              ? 'Half price. Full year. Headphones included.'
              : 'A private studio — and headphones to hear it.'}
          </Text>
          <Text style={styles.sub}>
            Yoga, breath, and sound that fit a workday. One payment. Twelve months.
          </Text>

          <View style={styles.priceCard}>
            {corporate ? (
              <>
                <Text style={styles.was}>₹{MEMBERSHIP_FULL_RUPEES.toLocaleString('en-IN')}</Text>
                <Text style={styles.now}>
                  ₹{MEMBERSHIP_CORPORATE_RUPEES.toLocaleString('en-IN')}
                </Text>
                <Text style={styles.badge}>50% off · banking & corporate</Text>
              </>
            ) : (
              <>
                <Text style={styles.now}>₹{MEMBERSHIP_FULL_RUPEES.toLocaleString('en-IN')}</Text>
                <Text style={styles.period}>/ year</Text>
              </>
            )}
            <Text style={styles.perDay}>About ₹{perDay} a day</Text>
          </View>

          {PERKS.map((line) => (
            <View key={line} style={styles.perk}>
              <Icon name="checkmark-circle" size={18} color="#4ADE80" />
              <Text style={styles.perkText}>{line}</Text>
            </View>
          ))}

          <Pressable
            style={({ pressed }) => [
              styles.cta,
              pressed && styles.pressed,
              busy && styles.disabled,
            ]}
            onPress={onPay}
            disabled={busy}
          >
            <Text style={styles.ctaText}>
              {busy ? 'Opening payment…' : `Pay ₹${price.toLocaleString('en-IN')} · start the year`}
            </Text>
          </Pressable>
          {onClose ? (
            <Pressable onPress={onClose} style={styles.later}>
              <Text style={styles.laterText}>Continue to the studio</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(5, 8, 14, 0.72)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#0E1422',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingBottom: 36,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  eyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.6,
    color: '#4ADE80',
    marginBottom: 10,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 28,
    color: '#fff',
    letterSpacing: -0.5,
    marginBottom: 10,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    lineHeight: 22,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 20,
  },
  priceCard: {
    backgroundColor: 'rgba(45, 212, 216, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(45, 212, 216, 0.35)',
    borderRadius: 18,
    padding: 18,
    marginBottom: 18,
  },
  was: {
    fontFamily: HomeFonts.medium,
    fontSize: 16,
    color: 'rgba(255,255,255,0.4)',
    textDecorationLine: 'line-through',
  },
  now: {
    fontFamily: DisplayFonts.bold,
    fontSize: 40,
    color: '#fff',
    letterSpacing: -1,
  },
  period: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: 'rgba(255,255,255,0.55)',
    marginTop: 2,
  },
  badge: {
    marginTop: 6,
    fontFamily: HomeFonts.bold,
    fontSize: 13,
    color: '#4ADE80',
  },
  perDay: {
    marginTop: 8,
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: 'rgba(255,255,255,0.6)',
  },
  perk: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  perkText: {
    flex: 1,
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: '#fff',
    lineHeight: 20,
  },
  cta: {
    marginTop: 14,
    backgroundColor: '#FFFFFF',
    paddingVertical: 18,
    borderRadius: 999,
    alignItems: 'center',
  },
  pressed: { opacity: 0.92 },
  disabled: { opacity: 0.7 },
  ctaText: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: '#12241F',
  },
  later: { alignItems: 'center', paddingVertical: 16 },
  laterText: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: 'rgba(255,255,255,0.5)',
  },
})
