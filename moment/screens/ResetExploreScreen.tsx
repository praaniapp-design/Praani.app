/**
 * Explore — docs/content-v2/PLAN.md §1(d): Right now (3 rows for this slot) → three shelves of rows
 * (During the workday / When it gets to you / Switching off; 5 rows + See all) → Quick reset row.
 * Tracks are rows, not cards; new tracks carry a "New" pill for NEW_DAYS. Tap → Moment player + outcome.
 */
import { useNavigation } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Svg, { Path } from 'react-native-svg'
import { StudioHubTabBar, useStudioHubTabBarPadding } from '../../components/navigation/StudioHubTabBar'
import { ScreenScrollView } from '../../components/ScreenScrollView'
import type { MainStackParamList } from '../../types'
import { Atmosphere } from '../components/Atmosphere'
import { WebDiv } from '../components/WebDiv'
import { MIND_TAGS, SITUATIONS } from '../content/mind'
import { EXPLORE_GROUPS, RESET_BY_ID, SHELF_ROWS, isNew, type ResetTrack } from '../content/resets'
import { injectMomentCss } from '../css/injectMomentCss'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { availableAt, pickReset } from '../logic/routeReset'
import { doneTodaySet, loadResetLog, type ResetEntry } from '../state/resetStore'
import { FONT, RESET_PALETTE as P } from '../theme/resetPalette'
import { fmtDuration } from '../utils/duration'
import { qaNow } from '../utils/qaNow'
import { webStyle } from '../utils/webStyle'

type Nav = StackNavigationProp<MainStackParamList, 'ResetExplore'>
const WEB = Platform.OS === 'web'
const BLOCK_LABEL = { morning: 'This morning', midday: 'Midday', afternoon: 'This afternoon', evening: 'This evening', night: 'Tonight' } as const
const SIT_LABEL: Record<string, string> = Object.fromEntries(SITUATIONS.map((s) => [s.id, s.label]))

/** One-line situation for a row: the track's primary situation label. */
function lineFor(t: ResetTrack): string {
  const sit = MIND_TAGS[t.id]?.situation?.[0]
  if (t.window) return 'Before the week starts'
  return (sit && SIT_LABEL[sit]) || 'Any time you need it'
}

function Rise({ i, children }: { i: number; children: React.ReactNode }) {
  const reduced = useReducedMotion()
  const a = useRef(new Animated.Value(reduced ? 1 : 0)).current
  useEffect(() => {
    if (reduced) return
    Animated.timing(a, { toValue: 1, duration: 700, delay: Math.min(40 * i, 600), easing: Easing.bezier(0.16, 1, 0.3, 1), useNativeDriver: !WEB }).start()
  }, [a, i, reduced])
  return <Animated.View style={{ opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }] }}>{children}</Animated.View>
}

function Row({ t, onPress, now, done, lead, last }: { t: ResetTrack; onPress: () => void; now: Date; done: boolean; lead?: 'hero' | 'quick'; last?: boolean }) {
  const fresh = isNew(t, now)
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${t.title}, ${fmtDuration(t.duration_sec)}${fresh ? ', new' : ''}${done ? ', played today' : ''}`}
      style={({ pressed }) => [s.row, last && { borderBottomWidth: 0 }, pressed && { backgroundColor: 'rgba(255,255,255,.05)', transform: [{ scale: 0.99 }] }]}>
      <View style={[s.lead, lead === 'hero' && s.leadHero]}>
        {WEB && lead === 'hero' ? <WebDiv style={[StyleSheet.absoluteFillObject as object, { borderRadius: 17 }, webStyle({ backgroundImage: `radial-gradient(circle at 34% 30%, ${P.c1} 0%, ${P.c2} 42%, ${P.c3} 100%)` })]} /> : null}
        {lead === 'quick'
          ? <Svg width={14} height={14} viewBox="0 0 14 14"><Path d="M7.8 1.2 3 8h3.6l-.8 4.8L11 6H7.3z" fill="#CFE6D5" /></Svg>
          : <Svg width={10} height={11} viewBox="0 0 11 12" style={{ marginLeft: 2 }}><Path d="M1.5 1.2v9.6c0 .5.5.8.9.5l7.4-4.8c.4-.3.4-.8 0-1.1L2.4.7c-.4-.3-.9 0-.9.5z" fill={lead === 'hero' ? P.deep : '#CFE6D5'} /></Svg>}
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <View style={s.titleLine}>
          <Text style={s.rowT} numberOfLines={2}>{t.title}</Text>
        </View>
        <View style={s.metaLine}>
          {fresh ? <View style={s.newPill}><Text style={s.newT}>New</Text></View> : null}
          <Text style={s.rowS} numberOfLines={1}>{lead === 'quick' ? 'Nothing wrong, just a reset' : lineFor(t)}</Text>
        </View>
      </View>
      <View style={s.right}>
        <Text style={s.dur}>{fmtDuration(t.duration_sec)}</Text>
        {done
          ? <Svg width={14} height={14} viewBox="0 0 14 14"><Path d="M2.5 7.4 5.6 10.4 11.5 3.8" stroke="#9FD0B0" strokeWidth={1.6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>
          : <View style={{ height: 14 }} />}
      </View>
    </Pressable>
  )
}

function Section({ title, sub, children, glass = true }: { title: string; sub?: string; children: React.ReactNode; glass?: boolean }) {
  return (
    <View style={s.group}>
      <View style={s.gHead}>
        <Text style={s.gT}>{title}</Text>
        {sub ? <Text style={s.gS} numberOfLines={1}>{sub}</Text> : null}
      </View>
      <View style={glass && s.panel}>
        {glass && WEB ? <WebDiv style={[StyleSheet.absoluteFillObject as object, { borderRadius: 22 }, webStyle({ backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,.06), 0 18px 40px rgba(0,0,0,.25)' })]} /> : null}
        {children}
      </View>
    </View>
  )
}

export default function ResetExploreScreen(): React.ReactElement {
  const navigation = useNavigation<Nav>()
  const insets = useSafeAreaInsets()
  const tabPad = useStudioHubTabBarPadding()
  const [now] = useState(() => qaNow() ?? new Date())
  const [log, setLog] = useState<ResetEntry[]>([])
  const [open, setOpen] = useState<Record<string, boolean>>({})
  useEffect(() => { injectMomentCss(); loadResetLog().then(setLog) }, [])
  const done = useMemo(() => doneTodaySet(log, now), [log, now])
  const pick = useMemo(() => pickReset(now, done), [now, done])
  const rightNow = [pick.hero, ...pick.alts].slice(0, 3)
  const go = (t: ResetTrack) => navigation.navigate('MomentHome', { trackId: t.id })
  // Windowed tracks (Monday Dread) only show inside their window.
  const shelves = EXPLORE_GROUPS.map((g) => ({
    ...g,
    tracks: g.ids.map((id) => RESET_BY_ID[id]).filter((t): t is ResetTrack => !!t && (!t.window || availableAt(t, now))),
  }))
  let i = 0
  return (
    <View style={s.root} testID="reset-explore-screen">
      <Atmosphere palette={P} band="night" />
      <ScreenScrollView contentContainerStyle={{ paddingTop: Math.max(insets.top, 12) + 12, paddingHorizontal: 20, paddingBottom: tabPad + 28 }}>
        <Pressable onPress={() => navigation.navigate('MomentHome')} style={s.back} accessibilityRole="button"><Text style={s.backT}>‹ Moment</Text></Pressable>
        <Text style={s.kicker}>Explore</Text>
        <Text style={s.h1}>Resets for the{'\n'}<Text style={s.h1i}>moment you're in</Text></Text>

        <Rise i={i++}>
          <Section title="Right now" sub={pick.slot === 'weekly' && now.getDay() === 1 ? 'Monday morning' : BLOCK_LABEL[pick.block]}>
            {rightNow.map((t, k) => <Row key={t.id} t={t} now={now} done={done.has(t.id)} lead={k === 0 ? 'hero' : undefined} last={k === rightNow.length - 1} onPress={() => go(t)} />)}
          </Section>
        </Rise>

        {shelves.map((g) => {
          const all = !!open[g.key]
          const rows = all ? g.tracks : g.tracks.slice(0, SHELF_ROWS)
          const more = g.tracks.length - SHELF_ROWS
          return (
            <Rise key={g.key} i={i++}>
              <Section title={g.title} sub={g.sub}>
                {rows.map((t, k) => <Row key={t.id} t={t} now={now} done={done.has(t.id)} last={k === rows.length - 1 && more <= 0} onPress={() => go(t)} />)}
                {more > 0 ? (
                  <Pressable onPress={() => setOpen((o) => ({ ...o, [g.key]: !all }))} accessibilityRole="button" style={({ pressed }) => [s.seeAll, pressed && { opacity: 0.7 }]}>
                    <Text style={s.seeAllT}>{all ? 'Show fewer' : `See all · ${g.tracks.length}`}</Text>
                    <Svg width={12} height={12} viewBox="0 0 12 12" style={all ? { transform: [{ rotate: '180deg' }] } : undefined}><Path d="M2.5 4.5 6 8l3.5-3.5" stroke="#CFE6D5" strokeWidth={1.4} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>
                  </Pressable>
                ) : null}
              </Section>
            </Rise>
          )
        })}

        <Rise i={i++}>
          <Section title="Quick reset" sub="One minute, any time">
            <Row t={pick.quick} now={now} done={done.has(pick.quick.id)} lead="quick" last onPress={() => go(pick.quick)} />
          </Section>
        </Rise>
      </ScreenScrollView>
      <StudioHubTabBar dark />
    </View>
  )
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: P.bg1 },
  back: { minHeight: 40, justifyContent: 'center', alignSelf: 'flex-start' },
  backT: { color: P.muted, fontFamily: FONT.ui, fontSize: 13.5 },
  kicker: { color: 'rgba(214,196,170,.72)', fontFamily: FONT.uiBold, fontSize: 10, letterSpacing: 2.4, textTransform: 'uppercase', marginTop: 8 },
  h1: { color: P.ink, fontFamily: FONT.display, fontSize: 34, lineHeight: 40, letterSpacing: -0.8, marginTop: 8 },
  h1i: { fontFamily: FONT.displayItalic, fontStyle: 'italic', color: '#BFDCC7' },
  group: { marginTop: 28 },
  gHead: { marginBottom: 10, paddingHorizontal: 4 },
  gT: { color: P.ink, fontFamily: FONT.display, fontSize: 21, letterSpacing: -0.4 },
  gS: { color: P.muted, fontFamily: FONT.displayItalic, fontStyle: 'italic', fontSize: 13.5, marginTop: 2 },
  panel: { borderRadius: 22, backgroundColor: 'rgba(255,255,255,.035)', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(225,236,226,.14)', overflow: 'hidden' },
  row: { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 13, paddingHorizontal: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(225,236,226,.09)' },
  lead: { width: 34, height: 34, overflow: 'hidden', borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,.06)', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(225,236,226,.18)' },
  leadHero: { backgroundColor: P.c2, borderColor: 'rgba(225,250,235,.35)', shadowColor: '#6FA285', shadowOpacity: 0.5, shadowRadius: 9, shadowOffset: { width: 0, height: 0 } },
  titleLine: { flexDirection: 'row', alignItems: 'center' },
  rowT: { color: P.ink, fontFamily: FONT.display, fontSize: 16.5, lineHeight: 21, letterSpacing: -0.25, flexShrink: 1 },
  metaLine: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 3 },
  rowS: { color: P.muted, fontFamily: FONT.ui, fontSize: 12, flexShrink: 1 },
  newPill: { paddingHorizontal: 7, paddingVertical: 1.5, borderRadius: 999, backgroundColor: 'rgba(214,196,170,.16)', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(214,196,170,.45)' },
  newT: { color: '#E8D7BC', fontFamily: FONT.uiBold, fontSize: 9, letterSpacing: 1.2, textTransform: 'uppercase' },
  right: { alignItems: 'flex-end', gap: 4, minWidth: 36 },
  dur: { color: 'rgba(225,236,226,.78)', fontFamily: FONT.ui, fontSize: 12.5, fontVariant: ['tabular-nums'] },
  seeAll: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 13, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(225,236,226,.09)' },
  seeAllT: { color: '#CFE6D5', fontFamily: FONT.uiBold, fontSize: 12.5, letterSpacing: 0.3 },
})
