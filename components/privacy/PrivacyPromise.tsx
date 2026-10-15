/**
 * Privacy copy — only what the code shows today:
 * - "What's on your mind?" answers and reset/program history live in device storage
 *   (moment/state/resetStore.ts, programStore.ts) and are not uploaded.
 * - When signed in, mood + practice totals back up to the member's own Praani account
 *   (services/sync/userStateSync.ts, practiceDailyRollup.ts) for cross-device sync.
 * - There is no employer/company view or report anywhere in the app or backend.
 * Do not claim more than this.
 */
import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Svg, { Circle, Path, Rect } from 'react-native-svg'

export const PRIVACY_HEADLINE = 'Your answers stay on this phone.'
export const PRIVACY_SUB = 'Praani has no employer view.'
export const PRIVACY_POINTS = [
  {
    t: 'Answers stay here',
    s: "What's on your mind and what you play are saved on this device.",
  },
  {
    t: 'No company view',
    s: 'There is no dashboard or report for your employer.',
  },
  {
    t: 'Backup is yours',
    s: 'Signed in, your progress backs up to your own account. Clear it in You.',
  },
]

export function PrivacyMark({ dark }: { dark?: boolean }) {
  const ink = dark ? '#8FD1A8' : '#3F6F58'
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
        Your answers{'\n'}
        <Text style={st.hi}>stay on this phone.</Text>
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
            <View style={[st.dot, { backgroundColor: dark ? '#8FD1A8' : '#8FD1A8' }]} />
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
  markLight: { backgroundColor: 'rgba(238,243,238,0.06)', borderColor: 'rgba(143,209,168,0.18)' },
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
  listLight: { backgroundColor: 'rgba(238,243,238,0.06)', borderColor: 'rgba(220,235,225,.1)' },
  listDark: { backgroundColor: 'rgba(255,255,255,.04)', borderColor: 'rgba(225,236,226,.14)' },
  row: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 15,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowLight: { borderBottomColor: 'rgba(220,235,225,.08)' },
  rowDark: { borderBottomColor: 'rgba(225,236,226,.09)' },
  dot: { width: 7, height: 7, borderRadius: 4, marginTop: 7 },
  rt: { fontFamily: 'Fraunces_400Regular', fontSize: 16.5, letterSpacing: -0.2 },
  rs: { fontFamily: 'Inter_500Medium', fontSize: 13, lineHeight: 19, marginTop: 3 },
})
