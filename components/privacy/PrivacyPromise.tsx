/**
 * The privacy promise — onboarding step + You → Privacy. Every line is true today:
 * moods, "What's on your mind?" answers, reset and program history live only in this device's storage
 * (moment/state/resetStore.ts, programStore.ts). Nothing of it is sent to an employer.
 */
import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Svg, { Circle, Path, Rect } from 'react-native-svg'

export const PRIVACY_HEADLINE = 'What you share stays on your phone.'
export const PRIVACY_SUB = 'Your company never sees your answers.'
export const PRIVACY_POINTS = [
  {
    t: 'Your answers stay on this phone',
    s: "Moods, what's on your mind, and what you play are saved on this device only.",
  },
  {
    t: 'Nobody at work sees them',
    s: 'Not your manager, not HR, not your company. There is no employer view of your answers.',
  },
  { t: 'Yours to clear', s: 'Delete it any time from You → Manage data.' },
]

export function PrivacyMark({ dark }: { dark?: boolean }) {
  const ink = dark ? '#CFE6D5' : '#2E5E4E'
  return (
    <View style={[st.mark, dark ? st.markDark : st.markLight]}>
      <Svg width={30} height={30} viewBox="0 0 30 30">
        <Rect
          x={7.5}
          y={13}
          width={15}
          height={11.5}
          rx={3.2}
          stroke={ink}
          strokeWidth={1.5}
          fill="none"
        />
        <Path
          d="M10.5 13v-2.6a4.5 4.5 0 0 1 9 0V13"
          stroke={ink}
          strokeWidth={1.5}
          fill="none"
          strokeLinecap="round"
        />
        <Circle cx={15} cy={18.4} r={1.5} fill={ink} />
      </Svg>
    </View>
  )
}

export function PrivacyPromise({
  dark,
  ink,
  muted,
}: {
  dark?: boolean
  ink: string
  muted: string
}) {
  return (
    <View style={st.wrap} testID="privacy-promise">
      <PrivacyMark dark={dark} />
      <Text style={[st.h, { color: ink }]} accessibilityRole="header">
        What you share{'\n'}
        <Text style={st.hi}>stays on your phone.</Text>
      </Text>
      <Text style={[st.sub, { color: muted }]}>{PRIVACY_SUB}</Text>
      <View style={[st.list, dark ? st.listDark : st.listLight]}>
        {PRIVACY_POINTS.map((p, i) => (
          <View
            key={p.t}
            style={[
              st.row,
              i === PRIVACY_POINTS.length - 1 && { borderBottomWidth: 0 },
              dark ? st.rowDark : st.rowLight,
            ]}
          >
            <View style={[st.dot, { backgroundColor: dark ? '#9FD0B0' : '#4E9474' }]} />
            <View style={{ flex: 1 }}>
              <Text style={[st.rt, { color: ink }]}>{p.t}</Text>
              <Text style={[st.rs, { color: muted }]}>{p.s}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  )
}

const st = StyleSheet.create({
  wrap: { alignItems: 'center', width: '100%', maxWidth: 420, alignSelf: 'center' },
  mark: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    borderWidth: StyleSheet.hairlineWidth,
  },
  markLight: { backgroundColor: 'rgba(255,255,255,.7)', borderColor: 'rgba(46,94,78,.18)' },
  markDark: { backgroundColor: 'rgba(255,255,255,.05)', borderColor: 'rgba(225,236,226,.2)' },
  h: {
    fontFamily: 'Fraunces_400Regular',
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.8,
    textAlign: 'center',
  },
  hi: { fontFamily: 'Fraunces_400Regular_Italic', fontStyle: 'italic' },
  sub: {
    fontFamily: 'Inter_500Medium',
    fontSize: 15.5,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: 12,
  },
  list: {
    marginTop: 26,
    width: '100%',
    borderRadius: 22,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  listLight: { backgroundColor: 'rgba(255,255,255,.72)', borderColor: 'rgba(26,43,37,.1)' },
  listDark: { backgroundColor: 'rgba(255,255,255,.04)', borderColor: 'rgba(225,236,226,.14)' },
  row: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 15,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowLight: { borderBottomColor: 'rgba(26,43,37,.08)' },
  rowDark: { borderBottomColor: 'rgba(225,236,226,.09)' },
  dot: { width: 7, height: 7, borderRadius: 4, marginTop: 7 },
  rt: { fontFamily: 'Fraunces_400Regular', fontSize: 16.5, letterSpacing: -0.2 },
  rs: { fontFamily: 'Inter_500Medium', fontSize: 13, lineHeight: 19, marginTop: 3 },
})
