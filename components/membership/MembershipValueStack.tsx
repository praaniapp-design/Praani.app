/**
 * Membership value stack — what a year includes, framed per day. Counts come from the live catalogue,
 * prices from constants/MembershipPricing. Earbuds are the corporate Welcome Kit (not charged).
 */
import React from 'react'
import { Platform, StyleSheet, Text, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { EarbudsArt } from '../earbuds/EarbudsArt'
import {
  MEMBERSHIP_CORPORATE_RUPEES,
  MEMBERSHIP_HEADPHONES_RUPEES,
} from '../../constants/MembershipPricing'
import { RESETS } from '../../moment/content/resets'
import { releasedPrograms } from '../../moment/content/programs'

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`
/** ₹1,999 / 365 → "₹5.5". */
export function perDay(rupees: number): string {
  return `₹${(Math.round((rupees / 365) * 10) / 10).toFixed(1)}`
}

export function valueItems(): { t: string; s: string }[] {
  const progs = releasedPrograms()
  return [
    { t: `${RESETS.length} one-minute resets`, s: 'For meetings, pressure and switching off' },
    {
      t: progs.length > 1 ? `${progs.length} short courses` : 'A short course',
      s: 'About 2 minutes a day',
    },
    { t: "What's on your mind?", s: 'Three taps to the right reset' },
  ]
}

/** Plain terms, shown before paying. Billing is a one-time Razorpay order (services/billing/kitCheckout.ts). */
export const MEMBERSHIP_TERMS = [
  'One payment. Does not renew automatically, so there is nothing to cancel.',
  'Earbuds come with the work-email plan and ship after payment.',
]

function Check() {
  return (
    <Svg width={14} height={14} viewBox="0 0 14 14">
      <Path
        d="M2.5 7.4 5.6 10.4 11.5 3.8"
        stroke="#9FD0B0"
        strokeWidth={1.7}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  )
}

export function MembershipValueStack({ compact }: { compact?: boolean }) {
  return (
    <View style={s.card} testID="membership-value-stack">
      <View style={s.glow} pointerEvents="none" />
      <Text style={s.price} accessibilityRole="header">
        {inr(MEMBERSHIP_CORPORATE_RUPEES)}
        <Text style={s.per}> with a work email</Text>
      </Text>
      <Text style={[s.day, { marginBottom: 16 }]}>
        Access until 31 March. Without a work email, ₹3,999 for 12 months.
      </Text>
      <View style={s.items}>
        {valueItems().map((v) => (
          <View key={v.t} style={s.item}>
            <View style={s.tick}>
              <Check />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.t}>{v.t}</Text>
              {compact ? null : <Text style={s.sub}>{v.s}</Text>}
            </View>
          </View>
        ))}
      </View>
      <View style={s.kit}>
        <View style={{ flex: 1 }}>
          <Text style={s.kitT}>Free Praani earbuds</Text>
          <Text style={s.kitS}>
            With the work-email plan, worth {inr(MEMBERSHIP_HEADPHONES_RUPEES)}
          </Text>
        </View>
        <EarbudsArt size={compact ? 96 : 112} />
      </View>
      <View style={s.terms}>
        {MEMBERSHIP_TERMS.map((t) => (
          <Text key={t} style={s.termT}>
            {t}
          </Text>
        ))}
      </View>
    </View>
  )
}

const s = StyleSheet.create({
  incl: {
    fontFamily: 'Fraunces_400Regular',
    fontSize: 22,
    lineHeight: 28,
    color: '#EEF3EE',
    marginBottom: 8,
  },
  terms: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(220,235,225,0.10)',
    gap: 6,
  },
  termT: { fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20, color: '#9DB0A6' },
  card: {
    marginBottom: 18,
    padding: 20,
    borderRadius: 26,
    overflow: 'hidden',
    backgroundColor: '#0E2A21',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(225,236,226,.16)',
    ...(Platform.OS === 'web'
      ? ({
          backgroundImage:
            'radial-gradient(120% 80% at 85% 0%, #2E5E4E 0%, #0E2A21 55%, #08120E 100%)',
          boxShadow: '0 24px 60px rgba(14,42,33,.35), inset 0 1px 0 rgba(255,255,255,.08)',
        } as object)
      : {}),
  },
  glow: {
    position: 'absolute',
    right: -60,
    top: -60,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(159,208,176,.10)',
  },
  eyebrow: {
    color: 'rgba(214,196,170,.85)',
    fontFamily: 'Inter_700Bold',
    fontSize: 10,
    letterSpacing: 2.2,
    textTransform: 'uppercase',
  },
  items: { marginTop: 12, gap: 11 },
  item: { flexDirection: 'row', gap: 11, alignItems: 'flex-start' },
  tick: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(159,208,176,.12)',
    marginTop: 1,
  },
  t: { color: '#F1F5EE', fontFamily: 'Fraunces_400Regular', fontSize: 16.5, letterSpacing: -0.2 },
  sub: {
    color: 'rgba(225,236,226,.62)',
    fontFamily: 'Inter_500Medium',
    fontSize: 12.5,
    marginTop: 2,
  },
  kit: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
    paddingLeft: 16,
    paddingRight: 6,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,.05)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(214,196,170,.35)',
  },
  kitEyebrow: {
    color: 'rgba(214,196,170,.85)',
    fontFamily: 'Inter_700Bold',
    fontSize: 9.5,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
  },
  kitT: {
    color: '#F1F5EE',
    fontFamily: 'Fraunces_400Regular_Italic',
    fontStyle: 'italic',
    fontSize: 21,
    marginTop: 4,
  },
  kitS: {
    color: 'rgba(225,236,226,.72)',
    fontFamily: 'Inter_500Medium',
    fontSize: 12.5,
    marginTop: 3,
  },
  priceRow: { flexDirection: 'row', marginTop: 18 },
  price: { color: '#F1F5EE', fontFamily: 'Fraunces_400Regular', fontSize: 30, letterSpacing: -0.8 },
  per: { fontSize: 15, color: 'rgba(225,236,226,.7)' },
  day: {
    color: 'rgba(225,236,226,.72)',
    fontFamily: 'Inter_500Medium',
    fontSize: 12.5,
    marginTop: 4,
  },
  compare: { flexDirection: 'row', gap: 10, marginTop: 14 },
  cmp: {
    flex: 1,
    padding: 12,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(225,236,226,.16)',
  },
  cmpOn: { borderColor: 'rgba(159,208,176,.55)', backgroundColor: 'rgba(159,208,176,.08)' },
  cmpName: {
    color: 'rgba(225,236,226,.7)',
    fontFamily: 'Inter_700Bold',
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  cmpPrice: { color: '#F1F5EE', fontFamily: 'Fraunces_400Regular', fontSize: 20, marginTop: 4 },
  cmpNote: {
    color: 'rgba(225,236,226,.6)',
    fontFamily: 'Inter_500Medium',
    fontSize: 11.5,
    marginTop: 2,
  },
})
