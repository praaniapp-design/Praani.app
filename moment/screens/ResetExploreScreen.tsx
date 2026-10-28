/**
 * Explore — docs/content-v2/PLAN.md §1(d): Right now (3 rows for this slot) → three shelves of rows
 * (During the workday / When it gets to you / Switching off; 5 rows + See all) → Quick reset row.
 * Tracks are rows, not cards; new tracks carry a "New" pill for NEW_DAYS. Tap → Moment player + outcome.
 */
import { useNavigation } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Svg, { Path } from 'react-native-svg'
import {
  StudioHubTabBar,
  useStudioHubTabBarPadding,
} from '../../components/navigation/StudioHubTabBar'
import { ScreenScrollView } from '../../components/ScreenScrollView'
import type { MainStackParamList } from '../../types'
import { Atmosphere } from '../components/Atmosphere'
import { WebDiv } from '../components/WebDiv'
import { MIND_TAGS, SITUATIONS } from '../content/mind'
import { EXPLORE_GROUPS, RESET_BY_ID, SHELF_ROWS, isNew, type ResetTrack } from '../content/resets'
import { injectMomentCss } from '../css/injectMomentCss'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { availableAt, pickReset } from '../logic/routeReset'
import { programStatus, type ProgramStatus } from '../logic/programs'
import { PROGRAMS, programReady, type Program } from '../content/programs'
import { loadPrograms, type ProgramState } from '../state/programStore'
import { doneTodaySet, loadResetLog, type ResetEntry } from '../state/resetStore'
import { FONT, RESET_PALETTE as P } from '../theme/resetPalette'
import { fmtDuration } from '../utils/duration'
import { qaNow } from '../utils/qaNow'
import { webStyle } from '../utils/webStyle'
import { LockGlyph } from '../components/LockGlyph'
import { useEntitlement } from '../../hooks/useEntitlement'
import { openMembershipScreen } from '../../services/billing/membershipNav'
import {
  RESET_LOCK_LINE,
  canPlayReset,
  entitlementOpen,
  freeDaysFor,
  programLockLine,
} from '../logic/access'

type Nav = StackNavigationProp<MainStackParamList, 'ResetExplore'>
const WEB = Platform.OS === 'web'
const SIT_LABEL: Record<string, string> = Object.fromEntries(SITUATIONS.map((s) => [s.id, s.label]))

/** One-line situation for a row: the track's primary situation label. */
function lineFor(t: ResetTrack): string {
  const sit = MIND_TAGS[t.id]?.situation?.[0]
  if (t.window) {
    return 'Before the week starts'
  }
  return (sit && SIT_LABEL[sit]) || 'Any time you need it'
}

const DAY_NAME: Record<string, string> = {
  sun: 'Sunday',
  mon: 'Monday',
  tue: 'Tuesday',
  wed: 'Wednesday',
  thu: 'Thursday',
  fri: 'Friday',
  sat: 'Saturday',
}
/** "sun17-mon11" → "Opens Sunday 5 pm". */
export function opensLabel(win: string): string {
  const m = /^([a-z]{3})(\d{1,2})-/.exec(win)
  if (!m) {
    return 'Opens soon'
  }
  const h = +m[2]
  const hh = h === 0 ? '12 am' : h < 12 ? `${h} am` : h === 12 ? '12 pm' : `${h - 12} pm`
  return `Opens ${DAY_NAME[m[1]] ?? ''} ${hh}`.replace('  ', ' ')
}

function Rise({ i, children }: { i: number; children: React.ReactNode }) {
  const reduced = useReducedMotion()
  const a = useRef(new Animated.Value(reduced ? 1 : 0)).current
  useEffect(() => {
    if (reduced) {
      return
    }
    Animated.timing(a, {
      toValue: 1,
      duration: 700,
      delay: Math.min(40 * i, 600),
      easing: Easing.bezier(0.16, 1, 0.3, 1),
      useNativeDriver: !WEB,
    }).start()
  }, [a, i, reduced])
  return (
    <Animated.View
      style={{
        opacity: a,
        transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }],
      }}
    >
      {children}
    </Animated.View>
  )
}

/** When every row would say the same thing, say it once as the section line. */
function sharedLine(ts: ResetTrack[]): string | undefined {
  const lines = ts.map((t) => lineFor(t))
  return lines.length > 1 && lines.every((l) => l === lines[0]) ? lines[0] : undefined
}

function Row({
  t,
  onPress,
  now,
  done,
  lead,
  last,
  closed,
  hideLine,
  locked,
}: {
  hideLine?: boolean
  locked?: boolean
  t: ResetTrack
  onPress: () => void
  now: Date
  done: boolean
  lead?: 'hero' | 'quick'
  last?: boolean
  closed?: boolean
}) {
  const fresh = isNew(t, now)
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${t.title}, ${fmtDuration(t.duration_sec)}${fresh ? ', new' : ''}${
        done ? ', played today' : ''
      }${locked ? `, ${RESET_LOCK_LINE}` : ''}`}
      disabled={closed}
      style={({ pressed }) => [
        s.row,
        last && { borderBottomWidth: 0 },
        closed && { opacity: 0.55 },
        pressed && { backgroundColor: 'rgba(255,255,255,.05)', transform: [{ scale: 0.99 }] },
      ]}
    >
      <View style={[s.lead, lead === 'hero' && s.leadHero]}>
        {WEB && lead === 'hero' ? (
          <WebDiv
            style={[
              StyleSheet.absoluteFillObject as object,
              { borderRadius: 17 },
              webStyle({
                backgroundImage: `radial-gradient(circle at 34% 30%, ${P.c1} 0%, ${P.c2} 42%, ${P.c3} 100%)`,
              }),
            ]}
          />
        ) : null}
        {lead === 'quick' ? (
          <Svg width={14} height={14} viewBox="0 0 14 14">
            <Path d="M7.8 1.2 3 8h3.6l-.8 4.8L11 6H7.3z" fill="#8FD1A8" />
          </Svg>
        ) : (
          <Svg width={10} height={11} viewBox="0 0 11 12" style={{ marginLeft: 2 }}>
            <Path
              d="M1.5 1.2v9.6c0 .5.5.8.9.5l7.4-4.8c.4-.3.4-.8 0-1.1L2.4.7c-.4-.3-.9 0-.9.5z"
              fill={lead === 'hero' ? P.deep : '#8FD1A8'}
            />
          </Svg>
        )}
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <View style={s.titleLine}>
          <Text style={s.rowT} numberOfLines={2}>
            {t.title}
          </Text>
        </View>
        <View style={s.metaLine}>
          {fresh ? (
            <View style={s.newPill}>
              <Text style={s.newT}>New</Text>
            </View>
          ) : null}
          {locked ? (
            <Text style={s.rowS} numberOfLines={1}>
              {RESET_LOCK_LINE}
            </Text>
          ) : hideLine ? null : (
            <Text style={s.rowS} numberOfLines={1}>
              {lead === 'quick'
                ? 'Nothing wrong, just a reset'
                : closed
                ? opensLabel(t.window)
                : lineFor(t)}
            </Text>
          )}
        </View>
      </View>
      <View style={s.right}>
        <Text style={s.dur}>{fmtDuration(t.duration_sec)}</Text>
        {done ? (
          <Svg width={14} height={14} viewBox="0 0 14 14">
            <Path
              d="M2.5 7.4 5.6 10.4 11.5 3.8"
              stroke="#8FD1A8"
              strokeWidth={1.6}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        ) : locked ? (
          <LockGlyph color={P.muted} />
        ) : hideLine ? null : (
          <View style={{ height: 14 }} />
        )}
      </View>
    </Pressable>
  )
}

function ProgramCard({
  p,
  ready,
  st,
  onPress,
  lockLine,
}: {
  p: Program
  ready: boolean
  st: ProgramStatus
  onPress: () => void
  /** Set when part or all of the program is paid and the listener has no membership. */
  lockLine?: string
}) {
  const label = !ready
    ? 'Soon'
    : st.complete
    ? 'Done'
    : st.enrolled
    ? `Day ${st.current} of ${st.total}`
    : `${p.days.length} days`
  return (
    <Pressable
      onPress={onPress}
      disabled={!ready}
      accessibilityRole="button"
      accessibilityLabel={`${p.title}, ${label}`}
      style={({ pressed }) => [
        s.pCard,
        !ready && { opacity: 0.6 },
        pressed && { transform: [{ scale: 0.98 }] },
      ]}
    >
      {WEB ? (
        <WebDiv
          style={[
            StyleSheet.absoluteFillObject as object,
            { borderRadius: 24 },
            webStyle({
              backgroundImage: ready
                ? 'radial-gradient(120% 90% at 85% 0%, rgba(111,162,133,.45) 0%, rgba(0,0,0,0.35) 45%, rgba(14,42,33,.2) 100%)'
                : 'none',
              boxShadow: ready
                ? 'inset 0 1px 0 rgba(255,255,255,.08), 0 18px 40px rgba(0,0,0,.3)'
                : 'none',
            }),
          ]}
        />
      ) : null}
      <View style={[s.pPill, !ready && s.pPillSoon, s.pPillRow]}>
        {lockLine && freeDaysFor(p.id) === 0 ? <LockGlyph size={12} color={P.muted} /> : null}
        <Text style={s.pPillT}>{label}</Text>
      </View>
      <Text style={s.pT}>{p.title}</Text>
      <Text style={s.pS} numberOfLines={2}>
        {p.goal}
      </Text>
      {ready && st.enrolled ? (
        <View style={s.pSegs}>
          {p.days.map((d, k) => (
            <View
              key={d.n}
              style={[s.pSeg, st.states[k] === 'done' && { backgroundColor: '#8FD1A8' }]}
            />
          ))}
        </View>
      ) : (
        <Text style={s.pFoot}>{ready ? lockLine ?? p.sub : 'Coming soon'}</Text>
      )}
    </Pressable>
  )
}

/* eslint-disable @typescript-eslint/no-var-requires */
/** Painted Evergreen Night banners for the life shelves (content-9). */
const SHELF_ART: Record<string, number> = {
  sleep: require('../../assets/images/shelves/sleep.jpg'),
  anxious: require('../../assets/images/shelves/anxious.jpg'),
  angry: require('../../assets/images/shelves/angry.jpg'),
  burnout: require('../../assets/images/shelves/burnout.jpg'),
  home: require('../../assets/images/shelves/home.jpg'),
  money: require('../../assets/images/shelves/money.jpg'),
}
/* eslint-enable @typescript-eslint/no-var-requires */

function Section({
  title,
  sub,
  children,
  glass = true,
  art,
}: {
  title: string
  sub?: string
  children: React.ReactNode
  glass?: boolean
  art?: number
}) {
  return (
    <View style={s.group}>
      {art ? (
        <View style={s.artWrap}>
          <Image source={art} style={s.art} resizeMode="cover" accessibilityIgnoresInvertColors />
          <View style={s.artFade} pointerEvents="none" />
        </View>
      ) : null}
      <View style={s.gHead}>
        <Text style={s.gT}>{title}</Text>
        {sub ? (
          <Text style={s.gS} numberOfLines={1}>
            {sub}
          </Text>
        ) : null}
      </View>
      <View style={glass && s.panel}>
        {glass && WEB ? (
          <WebDiv
            style={[
              StyleSheet.absoluteFillObject as object,
              { borderRadius: 22 },
              webStyle({
                backdropFilter: 'blur(14px)',
                WebkitBackdropFilter: 'blur(14px)',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,.06), 0 18px 40px rgba(0,0,0,.25)',
              }),
            ]}
          />
        ) : null}
        {children}
      </View>
    </View>
  )
}

import { livePacks, packTracks } from '../content/packs'

export default function ResetExploreScreen(): React.ReactElement {
  const navigation = useNavigation<Nav>()
  const insets = useSafeAreaInsets()
  const tabPad = useStudioHubTabBarPadding()
  const ent = useEntitlement()
  const gatesOpen = entitlementOpen(ent)
  const [now] = useState(() => qaNow() ?? new Date())
  const [log, setLog] = useState<ResetEntry[]>([])
  const [open, setOpen] = useState<Record<string, boolean>>({})
  const [progs, setProgs] = useState<ProgramState | null>(null)
  useEffect(() => {
    injectMomentCss()
    loadResetLog().then(setLog)
    loadPrograms().then(setProgs)
  }, [])
  const done = useMemo(() => doneTodaySet(log, now), [log, now])
  const pick = useMemo(() => pickReset(now, done), [now, done])
  const rightNow = [pick.hero, ...pick.alts].slice(0, 3)
  const isLocked = (t: ResetTrack) => !canPlayReset(t.id, ent)
  // Locked rows open membership straight away (no player that bounces back).
  const go = (t: ResetTrack) =>
    isLocked(t) ? openMembershipScreen() : navigation.navigate('MomentHome', { trackId: t.id })
  // Windowed tracks (Monday Dread) stay listed outside their window, dimmed with when they open.
  const shelves = EXPLORE_GROUPS.map((g) => ({
    ...g,
    tracks: g.ids.map((id) => RESET_BY_ID[id]).filter((t): t is ResetTrack => !!t),
  }))
  const packList = useMemo(() => livePacks(), [])
  let i = 0
  return (
    <View style={s.root} testID="reset-explore-screen">
      <Atmosphere palette={P} band="night" />
      <ScreenScrollView
        contentContainerStyle={{
          paddingTop: Math.max(insets.top, 12) + 12,
          paddingHorizontal: 24,
          paddingBottom: tabPad + 28,
        }}
      >
        <Pressable
          onPress={() => navigation.navigate('MomentHome')}
          style={s.back}
          accessibilityRole="button"
        >
          <Text style={s.backT}>‹ Moment</Text>
        </Pressable>
        <Text style={s.h1}>
          Resets for the{'\n'}
          <Text style={s.h1i}>moment you're in</Text>
        </Text>

        <Rise i={i++}>
          <View style={s.group}>
            <View style={s.gHead}>
              <Text style={s.gT}>Programs</Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 12, paddingRight: 24 }}
              style={{ marginHorizontal: -24, paddingLeft: 24 }}
              testID="explore-programs"
            >
              {PROGRAMS.slice()
                .sort((a, b) => a.order - b.order)
                .slice(0, 5)
                .map((p) => {
                  const ready = programReady(p)
                  const pst = programStatus(p, progs?.enrollments[p.id], now)
                  return (
                    <ProgramCard
                      key={p.id}
                      p={p}
                      ready={ready}
                      st={pst}
                      lockLine={gatesOpen || pst.enrolled ? undefined : programLockLine(p.id)}
                      onPress={() => ready && navigation.navigate('Program', { programId: p.id })}
                    />
                  )
                })}
            </ScrollView>
          </View>
        </Rise>

        <Rise i={i++}>
          <Section title="Right now" sub={sharedLine(rightNow)}>
            {rightNow.map((t, k) => (
              <Row
                key={t.id}
                t={t}
                now={now}
                done={done.has(t.id)}
                lead={k === 0 ? 'hero' : undefined}
                hideLine={!!sharedLine(rightNow)}
                locked={isLocked(t)}
                last={k === rightNow.length - 1}
                onPress={() => go(t)}
              />
            ))}
          </Section>
        </Rise>

        {packList.map((p) => {
          const rows = packTracks(p)
          return (
            <Rise key={p.id} i={i++}>
              <Section title={p.title} sub={p.sub}>
                {rows.map((t, k) => (
                  <Row
                    key={t.id}
                    t={t}
                    now={now}
                    done={done.has(t.id)}
                    locked={isLocked(t)}
                    last={k === rows.length - 1}
                    onPress={() => go(t)}
                  />
                ))}
              </Section>
            </Rise>
          )
        })}

        {shelves.map((g) => {
          const all = !!open[g.key]
          const rows = all ? g.tracks : g.tracks.slice(0, SHELF_ROWS)
          const more = g.tracks.length - SHELF_ROWS
          return (
            <Rise key={g.key} i={i++}>
              <Section title={g.title} sub={g.sub} art={SHELF_ART[g.key]}>
                {rows.map((t, k) => {
                  const closed = !!t.window && !availableAt(t, now)
                  return (
                    <Row
                      key={t.id}
                      t={t}
                      now={now}
                      done={done.has(t.id)}
                      closed={closed}
                      locked={isLocked(t)}
                      last={k === rows.length - 1 && more <= 0}
                      onPress={() => (closed ? undefined : go(t))}
                    />
                  )
                })}
                {more > 0 ? (
                  <Pressable
                    onPress={() => setOpen((o) => ({ ...o, [g.key]: !all }))}
                    accessibilityRole="button"
                    style={({ pressed }) => [s.seeAll, pressed && { opacity: 0.7 }]}
                  >
                    <Text style={s.seeAllT}>
                      {all ? 'Show fewer' : `See all · ${g.tracks.length}`}
                    </Text>
                    <Svg
                      width={12}
                      height={12}
                      viewBox="0 0 12 12"
                      style={all ? { transform: [{ rotate: '180deg' }] } : undefined}
                    >
                      <Path
                        d="M2.5 4.5 6 8l3.5-3.5"
                        stroke="#8FD1A8"
                        strokeWidth={1.4}
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </Svg>
                  </Pressable>
                ) : null}
              </Section>
            </Rise>
          )
        })}

        <Rise i={i++}>
          <Section title="Quick reset" sub="One minute, any time">
            <Row
              t={pick.quick}
              now={now}
              done={done.has(pick.quick.id)}
              lead="quick"
              last
              onPress={() => go(pick.quick)}
            />
          </Section>
        </Rise>
      </ScreenScrollView>
      <StudioHubTabBar dark />
    </View>
  )
}

const s = StyleSheet.create({
  artWrap: { height: 112, borderRadius: 18, overflow: 'hidden', marginBottom: 12 },
  art: { width: '100%', height: '100%' },
  artFade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(6, 20, 16, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(143, 209, 168, 0.18)',
    borderRadius: 18,
  },
  root: { flex: 1, backgroundColor: P.bg1 },
  back: { minHeight: 40, justifyContent: 'center', alignSelf: 'flex-start' },
  backT: { color: P.muted, fontFamily: FONT.ui, fontSize: 14 },
  kicker: {
    color: 'rgba(233,201,139,.72)',
    fontFamily: FONT.uiBold,
    fontSize: 11,
    letterSpacing: 2.4,
    textTransform: 'uppercase',
    marginTop: 8,
  },
  h1: {
    color: P.ink,
    fontFamily: FONT.display,
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -0.8,
    marginTop: 8,
  },
  h1i: { fontFamily: FONT.displayItalic, fontStyle: 'italic', color: '#8FD1A8' },
  group: { marginTop: 28 },
  gHead: { marginBottom: 10, paddingHorizontal: 0 },
  gT: { color: P.ink, fontFamily: FONT.display, fontSize: 21, letterSpacing: -0.4 },
  gS: {
    color: P.muted,
    fontFamily: FONT.displayItalic,
    fontStyle: 'italic',
    fontSize: 14,
    marginTop: 2,
  },
  panel: {
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,.035)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(225,236,226,.14)',
    overflow: 'hidden',
  },
  row: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(225,236,226,.09)',
  },
  lead: {
    width: 34,
    height: 34,
    overflow: 'hidden',
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,.06)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(225,236,226,.18)',
  },
  leadHero: {
    backgroundColor: P.c2,
    borderColor: 'rgba(225,250,235,.35)',
    shadowColor: '#8FD1A8',
    shadowOpacity: 0.5,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 0 },
  },
  titleLine: { flexDirection: 'row', alignItems: 'center' },
  rowT: {
    color: P.ink,
    fontFamily: FONT.display,
    fontSize: 16.5,
    lineHeight: 21,
    letterSpacing: -0.25,
    flexShrink: 1,
  },
  metaLine: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 3 },
  rowS: { color: P.muted, fontFamily: FONT.ui, fontSize: 14, flexShrink: 1 },
  newPill: {
    paddingHorizontal: 7,
    paddingVertical: 1.5,
    borderRadius: 999,
    backgroundColor: 'rgba(233,201,139,.16)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(233,201,139,.45)',
  },
  newT: {
    color: '#E9C98B',
    fontFamily: FONT.uiBold,
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  right: { alignItems: 'flex-end', gap: 4, minWidth: 36 },
  dur: {
    color: 'rgba(225,236,226,.78)',
    fontFamily: FONT.ui,
    fontSize: 14,
    fontVariant: ['tabular-nums'],
  },
  pCard: {
    width: 236,
    minHeight: 176,
    padding: 18,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,.045)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(225,236,226,.16)',
  },
  pPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: 'rgba(233,201,139,.16)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(233,201,139,.45)',
  },
  pPillRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pPillSoon: { backgroundColor: 'transparent', borderColor: 'rgba(225,236,226,.25)' },
  pPillT: {
    color: '#E9C98B',
    fontFamily: FONT.uiBold,
    fontSize: 11,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
  },
  pT: {
    color: P.ink,
    fontFamily: FONT.display,
    fontSize: 21,
    lineHeight: 25,
    letterSpacing: -0.4,
    marginTop: 14,
  },
  pS: {
    color: 'rgba(225,236,226,.68)',
    fontFamily: FONT.ui,
    fontSize: 14,
    lineHeight: 18,
    marginTop: 6,
  },
  pFoot: {
    color: 'rgba(225,236,226,.55)',
    fontFamily: FONT.displayItalic,
    fontStyle: 'italic',
    fontSize: 14,
    marginTop: 'auto' as unknown as number,
    paddingTop: 12,
  },
  pSegs: { flexDirection: 'row', gap: 4, marginTop: 'auto' as unknown as number, paddingTop: 14 },
  pSeg: { flex: 1, height: 4, borderRadius: 2, backgroundColor: 'rgba(225,236,226,.14)' },
  seeAll: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 13,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(225,236,226,.09)',
  },
  seeAllT: { color: '#8FD1A8', fontFamily: FONT.uiBold, fontSize: 14, letterSpacing: 0.3 },
})
