/**
 * Membership value stack — what a year includes, framed per day. Counts come from the live catalogue,
 * prices from constants/MembershipPricing. Earbuds are the corporate Welcome Kit (not charged).
 */
import React from 'react'
import { Platform, StyleSheet, Text, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { ProductCopy } from '../../constants/ProductCopy'
import { EarbudsArt } from '../earbuds/EarbudsArt'
import {
  MEMBERSHIP_CORPORATE_RUPEES,
  MEMBERSHIP_FULL_RUPEES,
} from '../../constants/MembershipPricing'
import { RESETS } from '../../moment/content/resets'
import { freeDaysFor, freeResetIds } from '../../moment/logic/access'
import { getBreathePaywallFreeIds, getVisibleTechniques } from '../../data/breathingTechniques'
import { YOGA_COURSES } from '../../data/yoga-courses'
import {
  activeStretchPlaylists,
  activeYogaPlaylists,
  videosForPlaylist,
} from '../../data/guidedVideos'
import { releasedPrograms } from '../../moment/content/programs'

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`

/** What is included, counted from the live catalogue and the same rules that lock content (moment/logic/access). */
export function valueFacts() {
  const progs = releasedPrograms()
  const totalDays = progs.reduce((n, p) => n + p.days.length, 0)
  const freeDays = progs.reduce((n, p) => n + Math.min(freeDaysFor(p.id), p.days.length), 0)
  const freeResets = [...freeResetIds()].filter((id) => RESETS.some((t) => t.id === id)).length
  const breathe = getVisibleTechniques().length
  const breatheFree = getBreathePaywallFreeIds().length
  const hubPlaylists = [...activeYogaPlaylists(), ...activeStretchPlaylists()]
  const videos = hubPlaylists.reduce((n, p) => n + videosForPlaylist(p.id).length, 0)
  return {
    resets: RESETS.length,
    freeResets,
    paidResets: RESETS.length - freeResets,
    courses: progs.length,
    totalDays,
    freeDays,
    breathe,
    breatheFree,
    videos,
    sessions: YOGA_COURSES.length,
  }
}

export function valueItems(): { t: string; s: string }[] {
  return [
    {
      t: 'Guided resets for every moment of your workday',
      s: 'A few are always free. Membership opens the rest.',
    },
    {
      t: 'Courses for stress, confidence and switching off',
      s: `Days 1–${freeDaysFor('work-stress-reset-7d')} of the Work Stress Reset are free.`,
    },
    {
      t: 'A full library for whatever the day throws at you',
      s: `Breathing, desk yoga and illustrated sessions. A taste of each is free.`,
    },
    {
      t: "Every option in What's on your mind?",
      s: 'Your first pick is always free. Membership adds the alternatives.',
    },
  ]
}

/** One plain line listing what never needs membership. */
export function alwaysFreeLine(): string {
  return "Always free: a daily reset, your first pick in What's on your mind?, Sounds and Walk."
}

/** Plain terms, shown before paying. Billing is a one-time Razorpay order (services/billing/kitCheckout.ts). */
export const MEMBERSHIP_TERMS = [
  'One payment. Does not renew automatically, so there is nothing to cancel.',
  'Earbuds ship to your address after payment.',
  'Corporate employee plan is valid for the financial year. The standard plan is 12 months from payment.',
]

function Check() {
  return (
    <Svg width={14} height={14} viewBox="0 0 14 14">
      <Path
        d="M2.5 7.4 5.6 10.4 11.5 3.8"
        stroke="#8FD1A8"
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
      <View style={s.kit}>
        <View style={{ flex: 1 }}>
          <Text style={s.kitT} accessibilityRole="header">
            Free wireless earbuds
          </Text>
          <Text style={s.kitS}>{ProductCopy.membership.kitValueLine}</Text>
          <Text style={s.kitS}>{ProductCopy.membership.kitShipLine}</Text>
        </View>
        <EarbudsArt size={compact ? 96 : 112} />
      </View>
      <View
        accessible
        accessibilityRole="header"
        accessibilityLabel={`Was ${inr(MEMBERSHIP_FULL_RUPEES)}, now ${inr(
          MEMBERSHIP_CORPORATE_RUPEES
        )}. Corporate employee plan, 50% off.`}
        testID="membership-price"
      >
        <View style={s.priceLine}>
          <Text style={s.was}>{inr(MEMBERSHIP_FULL_RUPEES)}</Text>
          <Text style={s.price}>{inr(MEMBERSHIP_CORPORATE_RUPEES)}</Text>
        </View>
        <Text style={[s.day, { marginBottom: 16 }]}>Corporate employee plan · 50% off</Text>
      </View>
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
      <Text style={s.free} testID="membership-always-free">
        {alwaysFreeLine()}
      </Text>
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
    backgroundColor: '#0F1C17',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(225,236,226,.16)',
    ...(Platform.OS === 'web'
      ? ({
          backgroundImage:
            'radial-gradient(120% 80% at 85% 0%, #3F6F58 0%, #0F1C17 55%, #0B1411 100%)',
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
    color: 'rgba(233,201,139,.85)',
    fontFamily: 'Inter_700Bold',
    fontSize: 11,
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
  t: { color: '#EEF3EE', fontFamily: 'Fraunces_400Regular', fontSize: 16.5, letterSpacing: -0.2 },
  sub: {
    color: 'rgba(225,236,226,.62)',
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    marginTop: 2,
  },
  free: {
    marginTop: 16,
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    lineHeight: 20,
    color: '#9DB0A6',
  },
  kit: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
    paddingLeft: 16,
    paddingRight: 6,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,.05)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(233,201,139,.35)',
  },
  kitEyebrow: {
    color: 'rgba(233,201,139,.85)',
    fontFamily: 'Inter_700Bold',
    fontSize: 11,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
  },
  kitT: {
    color: '#EEF3EE',
    fontFamily: 'Fraunces_400Regular_Italic',
    fontStyle: 'italic',
    fontSize: 21,
    marginTop: 4,
  },
  kitS: {
    color: 'rgba(225,236,226,.72)',
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    marginTop: 3,
  },
  priceLine: { flexDirection: 'row', alignItems: 'baseline', gap: 12 },
  was: {
    color: 'rgba(225,236,226,.55)',
    fontFamily: 'Fraunces_400Regular',
    fontSize: 22,
    textDecorationLine: 'line-through',
  },
  priceRow: { flexDirection: 'row', marginTop: 18 },
  price: { color: '#EEF3EE', fontFamily: 'Fraunces_400Regular', fontSize: 30, letterSpacing: -0.8 },
  per: { fontSize: 15, color: 'rgba(225,236,226,.7)' },
  day: {
    color: 'rgba(225,236,226,.72)',
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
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
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  cmpPrice: { color: '#EEF3EE', fontFamily: 'Fraunces_400Regular', fontSize: 20, marginTop: 4 },
  cmpNote: {
    color: 'rgba(225,236,226,.6)',
    fontFamily: 'Inter_500Medium',
    fontSize: 11.5,
    marginTop: 2,
  },
})
