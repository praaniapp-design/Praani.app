/**
 * Membership value stack — what a year includes, framed per day. Counts come from the live catalogue,
 * prices from constants/MembershipPricing. Earbuds are the corporate Welcome Kit (not charged).
 */
import React, { useState } from 'react'
import { Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { ProductCopy } from '../../constants/ProductCopy'
import { DAY_COVER } from '../../content/covers'
import { libraryFacts } from '../../content/libraryFacts'
import { MEMBERSHIP_FAQ, MEMBERSHIP_STEPS } from '../../content/membershipFaq'
import { EarbudsGiftCard } from '../earbuds/EarbudsGiftCard'
import {
  MEMBERSHIP_CORPORATE_RUPEES,
  MEMBERSHIP_FULL_RUPEES,
} from '../../constants/MembershipPricing'
import { purchaseTerm } from '../../services/billing/membershipPeriod'
import { RESETS } from '../../moment/content/resets'
import { freeDaysFor, freeResetIds } from '../../moment/logic/access'
import { getBreathePaywallFreeIds, getVisibleTechniques } from '../../data/breathingTechniques'
import { YOGA_COURSES } from '../../data/yoga-courses'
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
  return {
    resets: RESETS.length,
    freeResets,
    paidResets: RESETS.length - freeResets,
    courses: progs.length,
    totalDays,
    freeDays,
    breathe,
    breatheFree,
    sessions: YOGA_COURSES.length,
  }
}

export function valueItems(): { t: string; s: string }[] {
  const v = valueFacts()
  const f = libraryFacts()
  return [
    { t: `${v.resets} guided resets`, s: 'For the call, the inbox, the commute and 2 am.' },
    { t: `${v.courses} short courses`, s: 'Stress, focus, confidence and switching off.' },
    { t: `${f.yoga} yoga classes and ${f.flows} flows`, s: 'Desk, standing, floor and bedtime.' },
    { t: `${v.breathe} breathing patterns`, s: 'Paced on screen, eyes open.' },
    { t: 'Every workday tool', s: 'Meeting prep, work words, sleep kit, focus blocks.' },
  ]
}

/** One plain line listing what never needs membership. */
export function alwaysFreeLine(): string {
  return "Always free: a daily reset, your first pick in What's on your mind?, Sounds and Walk."
}

/**
 * Plain terms, shown before paying, with the exact end date for someone paying today.
 * Billing is a one-time Razorpay order (services/billing/kitCheckout.ts).
 */
export function membershipTerms(now: Date = new Date()): string[] {
  return [
    `Both plans run for 12 months from payment. Pay today and yours is valid until ${
      purchaseTerm(now).label
    }.`,
    'One-time payment. Earbuds ship to your address after payment.',
  ]
}

function Check() {
  return (
    <Svg width={14} height={14} viewBox="0 0 14 14">
      <Path
        d="M2.5 7.4 5.6 10.4 11.5 3.8"
        stroke="#1B6B4D"
        strokeWidth={1.7}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  )
}

export function MembershipValueStack({ compact }: { compact?: boolean }) {
  const full = MEMBERSHIP_FULL_RUPEES
  const corporate = MEMBERSHIP_CORPORATE_RUPEES
  const save = full - corporate
  const term = purchaseTerm()
  const showCompare = save > 0
  const offPct = full > 0 ? Math.round((save / full) * 100) : 0
  const priceLabel = showCompare
    ? `${inr(
        corporate
      )} for 12 months. Corporate employee plan, ${offPct}% less than the public price of ${inr(
        full
      )}. Valid until ${term.label}.`
    : `${inr(corporate)} for 12 months. Corporate employee plan. Valid until ${term.label}.`
  return (
    <View testID="membership-value-stack">
      <View style={[s.card, LIFT]}>
        <Image source={DAY_COVER.dusk} style={s.photo} resizeMode="cover" accessible={false} />
        <View style={s.pad}>
          <View
            accessible
            accessibilityRole="header"
            accessibilityLabel={priceLabel}
            testID="membership-price"
          >
            <Text style={s.day}>
              {showCompare ? `Corporate employee plan · ${offPct}% off` : 'Corporate employee plan'}
            </Text>
            <View style={s.priceLine}>
              <Text style={s.price}>{inr(corporate)}</Text>
              {showCompare ? <Text style={s.was}>{inr(full)}</Text> : null}
            </View>
            <Text style={s.until} testID="membership-valid-until">
              12 months · valid until {term.label}
            </Text>
          </View>
          <View style={s.items}>
            {valueItems().map((v) => (
              <View key={v.t} style={s.item}>
                <View style={s.tick}>
                  <Check />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.t}>{v.t}</Text>
                  <Text style={s.sub}>{v.s}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      </View>

      <EarbudsGiftCard compact={compact} line={`${ProductCopy.membership.kitValueLine}`} />

      {compact ? null : (
        <>
          <Text style={s.h} accessibilityRole="header">
            How it works
          </Text>
          <View style={s.steps}>
            {MEMBERSHIP_STEPS.map((x, i) => (
              <View key={x.t} style={s.item}>
                <View style={s.num}>
                  <Text style={s.numT}>{i + 1}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.t}>{x.t}</Text>
                  <Text style={s.sub}>{x.s}</Text>
                </View>
              </View>
            ))}
          </View>
          <Text style={s.h} accessibilityRole="header">
            Good to know
          </Text>
          <Faq />
        </>
      )}
      <View style={s.terms}>
        {membershipTerms().map((t) => (
          <Text key={t} style={s.termT}>
            {t}
          </Text>
        ))}
      </View>
    </View>
  )
}

function Faq() {
  const [open, setOpen] = useState<number | null>(null)
  return (
    <View style={[s.card, LIFT, { paddingHorizontal: 18 }]} testID="membership-faq">
      {MEMBERSHIP_FAQ.map((x, i) => {
        const on = open === i
        return (
          <View key={x.q} style={i > 0 && s.faqLine}>
            <Pressable
              onPress={() => setOpen(on ? null : i)}
              accessibilityRole="button"
              aria-expanded={on}
              accessibilityLabel={x.q}
              style={s.faqRow}
              testID={`membership-faq-${i}`}
            >
              <Text style={s.faqQ}>{x.q}</Text>
              <Text style={s.faqSign} aria-hidden>
                {on ? '−' : '+'}
              </Text>
            </Pressable>
            {on ? <Text style={s.faqA}>{x.a}</Text> : null}
          </View>
        )
      })}
    </View>
  )
}

const LIFT = (
  Platform.OS === 'web'
    ? { boxShadow: '0 1px 2px rgba(16,48,36,.05), 0 10px 30px rgba(16,48,36,.07)' }
    : null
) as object | null

const s = StyleSheet.create({
  card: {
    marginBottom: 14,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(16,48,36,0.10)',
  },
  photo: { width: '100%', height: 150 },
  pad: { padding: 20 },
  day: { color: '#1B6B4D', fontFamily: 'Inter_600SemiBold', fontSize: 14 },
  priceLine: { flexDirection: 'row', alignItems: 'baseline', gap: 12, marginTop: 4 },
  price: {
    color: '#10271E',
    fontFamily: 'Fraunces_400Regular',
    fontSize: 44,
    lineHeight: 52,
    letterSpacing: -1,
  },
  was: {
    color: '#5C6F66',
    fontFamily: 'Fraunces_400Regular',
    fontSize: 22,
    textDecorationLine: 'line-through',
  },
  until: { color: '#4A5E55', fontFamily: 'Inter_500Medium', fontSize: 14 },
  items: {
    marginTop: 18,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: 'rgba(16,48,36,0.10)',
    gap: 14,
  },
  item: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  tick: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(27,107,77,0.10)',
  },
  t: { color: '#10271E', fontFamily: 'Fraunces_400Regular', fontSize: 17, lineHeight: 23 },
  sub: { color: '#4A5E55', fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20 },
  h: {
    marginTop: 26,
    marginBottom: 14,
    color: '#10271E',
    fontFamily: 'Fraunces_400Regular',
    fontSize: 22,
    lineHeight: 28,
  },
  steps: { gap: 16 },
  num: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1B6B4D',
  },
  numT: { color: '#FFFFFF', fontFamily: 'Inter_600SemiBold', fontSize: 14 },
  faqRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 56,
    paddingVertical: 14,
  },
  faqLine: { borderTopWidth: 1, borderTopColor: 'rgba(16,48,36,0.10)' },
  faqQ: {
    flex: 1,
    color: '#10271E',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 15,
    lineHeight: 21,
  },
  faqSign: { color: '#1B6B4D', fontFamily: 'Fraunces_400Regular', fontSize: 22 },
  faqA: {
    color: '#4A5E55',
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    lineHeight: 23,
    paddingBottom: 18,
  },
  terms: { marginTop: 18, gap: 6 },
  termT: { fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20, color: '#4A5E55' },
})
