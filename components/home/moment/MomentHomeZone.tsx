/**
 * Moment Home zone — replaces StudioHeader + StudioTodayBlock + CoachStrip (blue zone).
 * Orb + pickMoment + Yes / Not now. Soft-entry stays in place (lighter/later) — no navigate-away.
 * Walk FAB remains the real StudioBottomPanel Walk path.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Atmosphere } from '../../../moment/components/Atmosphere'
import { Brand } from '../../../moment/components/Brand'
import { DayDots } from '../../../moment/components/DayDots'
import { EmText } from '../../../moment/components/EmText'
import { Orb } from '../../../moment/components/Orb'
import { PrimaryButton } from '../../../moment/components/PrimaryButton'
import { WebDiv } from '../../../moment/components/WebDiv'
import { pickCoachLine } from '../../../moment/content/coach'
import { LATER, LIGHTER } from '../../../moment/content/copy'
import {
  DEMO_BY_ID,
  KIND_LABEL,
  KIND_SESSION,
  interpolate,
  type DemoSession,
  type SessionKind,
} from '../../../moment/content/sessions'
import { injectMomentCss } from '../../../moment/css/injectMomentCss'
import { pickMoment } from '../../../moment/logic/pickMoment'
import { pickAlternates, pickLighter } from '../../../moment/logic/ranker'
import {
  resolveMomentSessionNav,
  type MomentNavTarget,
} from '../../../moment/navigateMomentSession'
import {
  BAND_CLOCK,
  BAND_DOT,
  resolvePalette,
  bandFromDate,
  type TimeBand,
} from '../../../moment/theme/tokens'
import { liveClockLabel, weekdayShort } from '../../../moment/utils/time'

export type HomeMode = 'prompt' | 'lighter' | 'later' | 'done' | 'rest'

type NavigateMain = (route: string, params?: object) => void

type Props = {
  /** Display name for interpolate — falls back to "friend". */
  displayName?: string | null
  /** Lifetime completed sessions — drives pickMoment zero-history. */
  completedCount: number
  /** Quiet hours — Soft Listening ineligible. */
  quietHours?: boolean
  navigateMain: NavigateMain
  /** Optional band override (preview / QA). */
  bandOverride?: TimeBand | null
}

const KIND_ROWS: {
  kind: SessionKind
  title: string
  sub: string
  icon: 'breathe' | 'yoga' | 'walk' | 'clear'
}[] = [
  { kind: 'breathe', title: 'Breathe', sub: 'One to five minutes', icon: 'breathe' },
  { kind: 'desk_move', title: 'Desk move', sub: 'Neck, jaw, wrists, posture', icon: 'yoga' },
  { kind: 'walk', title: 'Walk', sub: 'Timer-led · easy pace', icon: 'walk' },
  { kind: 'clear_head', title: 'Clear head', sub: 'Set one aside', icon: 'clear' },
]

function go(nav: NavigateMain, target: MomentNavTarget) {
  if (target.params === undefined) {
    nav(target.route)
    return
  }
  nav(target.route, target.params as object)
}

export function MomentHomeZone({
  displayName,
  completedCount,
  quietHours = false,
  navigateMain,
  bandOverride = null,
}: Props): React.ReactElement {
  const name = displayName?.trim() || 'friend'
  const [soft, setSoft] = useState(false)
  const [homeMode, setHomeMode] = useState<HomeMode>('prompt')
  const [lastDeclineAt, setLastDeclineAt] = useState<number | null>(null)
  const [clock, setClock] = useState(liveClockLabel())
  const [flare, setFlare] = useState(false)
  const navigating = useRef(false)

  const band: TimeBand = bandOverride ?? bandFromDate()
  const palette = useMemo(() => resolvePalette(band, soft), [band, soft])
  const live = bandOverride == null

  useEffect(() => {
    injectMomentCss()
  }, [])

  useEffect(() => {
    navigating.current = false
  }, [homeMode, band])

  useEffect(() => {
    if (!live) return
    const id = setInterval(() => setClock(liveClockLabel()), 30_000)
    return () => clearInterval(id)
  }, [live])

  useEffect(() => {
    if (homeMode !== 'done') return
    setFlare(true)
    const t = setTimeout(() => setHomeMode('rest'), 5200)
    return () => clearTimeout(t)
  }, [homeMode])

  // Soft palette after Not now recovers (~45s) — home stays usable
  useEffect(() => {
    if (homeMode !== 'lighter' && homeMode !== 'later') return
    const t = setTimeout(() => setSoft(false), 45_000)
    return () => clearTimeout(t)
  }, [homeMode])

  const rankCtx = useMemo(
    () => ({
      band,
      now: new Date(),
      prefs: {
        prefLength: 'any' as const,
        deskOnly: false,
        mutedKinds: [] as SessionKind[],
        favorites: [] as string[],
      },
      sessionLog: [],
      lastDeclineAt,
      weekday: new Date().getDay(),
    }),
    [band, lastDeclineAt]
  )

  const session: DemoSession = useMemo(() => {
    if (homeMode === 'lighter' || homeMode === 'later') {
      return pickLighter(rankCtx)
    }
    const picked = pickMoment({
      completedCount,
      band,
      quiet: quietHours,
      deskOnly: false,
    })
    return DEMO_BY_ID[picked.id] ?? DEMO_BY_ID['demo-dawn-breathe']
  }, [homeMode, rankCtx, completedCount, band, quietHours])

  const alternates = useMemo(() => {
    if (completedCount < 1) return [] as DemoSession[]
    return pickAlternates(rankCtx, session.id, 3)
  }, [rankCtx, session.id, completedCount])

  const coachReady = useMemo(() => {
    return pickCoachLine({
      kind: session.kind,
      band,
      sessionId: session.id,
      salt: session.id.length * 13 + band.length,
    })
  }, [session, band])

  const line = useMemo(() => {
    if (homeMode === 'lighter') return LIGHTER
    if (homeMode === 'later') return LATER
    if (homeMode === 'done') return interpolate(session.done, name)
    if (homeMode === 'rest') return interpolate(session.rest, name)
    return interpolate(session.homeLine, name)
  }, [homeMode, session, name])

  const showActs = homeMode === 'prompt' || homeMode === 'lighter'
  const showAlt = homeMode === 'later' || homeMode === 'rest'
  const altLabel = homeMode === 'rest' ? 'Start another' : 'Start anyway'
  const dim = homeMode === 'later'
  const clockText = `${weekdayShort()} · ${live ? clock : BAND_CLOCK[band]}`

  const startSession = (s: DemoSession) => {
    if (navigating.current) return
    navigating.current = true
    setSoft(false)
    go(navigateMain, resolveMomentSessionNav(s))
    setTimeout(() => {
      navigating.current = false
    }, 1200)
  }

  /** Soft-entry: Not now never navigates away — lighter / later only. */
  const onNotNow = () => {
    setLastDeclineAt(Date.now())
    if (homeMode === 'prompt') {
      setSoft(true)
      setHomeMode('lighter')
    } else {
      setSoft(true)
      setHomeMode('later')
    }
  }

  return (
    <View style={styles.zone} testID="moment-home-zone">
      <Atmosphere palette={palette} band={band} />

      <View style={styles.top}>
        <Brand palette={palette} />
        <Text style={[styles.clock, { color: palette.muted }]}>{clockText}</Text>
      </View>

      <View style={styles.stage}>
        <Orb
          palette={palette}
          size={262}
          dim={dim}
          night={band === 'night'}
          flare={flare && (homeMode === 'done' || homeMode === 'rest')}
        />
      </View>

      <DayDots nowIndex={BAND_DOT[band]} done={[]} palette={palette} />

      <View style={styles.copy}>
        <EmText
          key={`${homeMode}-${band}-${line}`}
          style={[styles.line, { color: palette.ink }]}
          emStyle={{ fontStyle: 'italic', fontFamily: 'Fraunces_400Regular_Italic' }}
          animate
        >
          {line}
        </EmText>

        {showActs ? (
          <WebDiv className="praani-caption-in" style={styles.caption}>
            <Text style={[styles.capText, { color: palette.muted }]}>{KIND_LABEL[session.kind]}</Text>
            <View style={[styles.capRule, { backgroundColor: palette.muted }]} />
            <Text style={[styles.capText, { color: palette.muted }]}>{session.durationLabel}</Text>
          </WebDiv>
        ) : (
          <View style={styles.captionSpacer} />
        )}
        {showActs && coachReady ? (
          <Text style={[styles.coach, { color: palette.muted }]}>{coachReady}</Text>
        ) : null}
      </View>

      <WebDiv className={showActs ? 'praani-acts-in' : undefined} style={styles.actions}>
        {showActs ? (
          <>
            <PrimaryButton
              label="Yes, let's go"
              palette={palette}
              onPress={() => startSession(session)}
            />
            <Pressable
              onPress={onNotNow}
              style={styles.quiet}
              accessibilityRole="button"
              accessibilityLabel="Not now"
            >
              <Text style={[styles.quietText, { color: palette.muted }]}>Not now</Text>
            </Pressable>
          </>
        ) : null}
        {showAlt ? (
          <Pressable
            onPress={() => {
              if (homeMode === 'rest') {
                setHomeMode('prompt')
                setSoft(false)
              } else {
                startSession(DEMO_BY_ID['demo-lighter-60s'])
              }
            }}
            style={styles.alt}
            accessibilityRole="button"
          >
            <Text
              style={[styles.altText, { color: palette.muted, textDecorationColor: palette.line }]}
            >
              {altLabel}
            </Text>
          </Pressable>
        ) : null}
      </WebDiv>

      {homeMode === 'prompt' && alternates.length > 0 ? (
        <View style={styles.alts}>
          <Text style={[styles.altsTitle, { color: palette.muted }]}>Try something else</Text>
          {alternates.map((a) => (
            <Pressable
              key={a.id}
              onPress={() => startSession(a)}
              style={[styles.altRow, { borderTopColor: palette.line }]}
              accessibilityRole="button"
              accessibilityLabel={a.title}
            >
              <Text style={[styles.altRowTitle, { color: palette.ink }]}>{a.title}</Text>
              <Text style={[styles.altRowSub, { color: palette.muted }]}>
                {KIND_LABEL[a.kind]} · {a.durationLabel}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      <View style={[styles.more, { opacity: dim ? 0.45 : 0.85 }]}>
        <Text style={[styles.moreTitle, { color: palette.muted }]}>Whenever you're ready</Text>
        <View>
          {KIND_ROWS.map((row) => (
            <KindRow
              key={row.kind}
              title={row.title}
              sub={row.sub}
              icon={row.icon}
              palette={palette}
              onPress={() => {
                const id = KIND_SESSION[row.kind]
                if (id && DEMO_BY_ID[id]) startSession(DEMO_BY_ID[id])
              }}
            />
          ))}
        </View>
      </View>
    </View>
  )
}

function KindIcon({
  type,
  color,
}: {
  type: 'breathe' | 'yoga' | 'walk' | 'clear'
  color: string
}) {
  if (type === 'breathe') {
    return (
      <View style={{ width: 20, height: 20, alignItems: 'center', justifyContent: 'center' }}>
        <View
          style={[
            styles.iconRing,
            { borderColor: color, width: 16, height: 16, borderRadius: 8, opacity: 0.65 },
          ]}
        />
        <View style={[styles.iconDot, { backgroundColor: color }]} />
      </View>
    )
  }
  if (type === 'yoga') {
    return (
      <View
        style={{
          width: 20,
          height: 20,
          alignItems: 'center',
          justifyContent: 'flex-end',
          paddingBottom: 1,
        }}
      >
        <View
          style={[styles.iconDot, { backgroundColor: color, position: 'relative', marginBottom: 3 }]}
        />
        <View
          style={{ width: 12, height: 9, borderBottomWidth: 1.4, borderColor: color, borderRadius: 8 }}
        />
      </View>
    )
  }
  if (type === 'walk') {
    return (
      <View style={{ width: 20, height: 20, alignItems: 'center', justifyContent: 'center' }}>
        <View
          style={{ width: 13, height: 1.4, backgroundColor: color, transform: [{ rotate: '-28deg' }] }}
        />
        <View style={[styles.iconDot, { backgroundColor: color, right: 1, top: 3 }]} />
      </View>
    )
  }
  return (
    <View style={{ width: 20, height: 20, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{ width: 14, height: 5, borderBottomWidth: 1.4, borderColor: color, borderRadius: 8 }}
      />
      <View
        style={{
          width: 14,
          height: 5,
          borderTopWidth: 1.4,
          borderColor: color,
          borderRadius: 8,
          marginTop: 3,
        }}
      />
    </View>
  )
}

function KindRow({
  title,
  sub,
  icon,
  palette,
  onPress,
}: {
  title: string
  sub: string
  icon: 'breathe' | 'yoga' | 'walk' | 'clear'
  palette: ReturnType<typeof resolvePalette>
  onPress: () => void
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.navRow, { borderTopColor: palette.line }]}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${sub}`}
    >
      <View style={styles.iconSlot}>
        <KindIcon type={icon} color={palette.muted} />
      </View>
      <View style={styles.navCopy}>
        <Text style={[styles.navText, { color: palette.ink }]}>{title}</Text>
        <Text style={[styles.navSub, { color: palette.muted }]}>{sub}</Text>
      </View>
      <Text style={[styles.chev, { color: palette.muted }]}>›</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  zone: {
    marginHorizontal: -20,
    paddingHorizontal: 22,
    paddingBottom: 8,
    position: 'relative',
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 34,
    marginTop: 4,
  },
  clock: { fontFamily: 'Inter_500Medium', fontSize: 12, letterSpacing: 0.1 },
  stage: {
    height: 300,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: -24,
  },
  copy: { marginTop: 10, alignItems: 'center' },
  line: {
    fontFamily: 'Fraunces_400Regular',
    fontSize: 25,
    lineHeight: 31,
    letterSpacing: -0.35,
    textAlign: 'center',
    minHeight: 93,
    paddingHorizontal: 4,
  },
  caption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 18,
    marginTop: 12,
  },
  captionSpacer: { height: 30 },
  coach: {
    marginTop: 10,
    fontFamily: 'Fraunces_400Regular_Italic',
    fontStyle: 'italic',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    opacity: 0.85,
    paddingHorizontal: 12,
  },
  capText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 11,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
  },
  capRule: { width: 18, height: 1, opacity: 0.55 },
  actions: {
    marginTop: 22,
    minHeight: 110,
    alignItems: 'center',
    gap: 4,
  },
  quiet: { paddingVertical: 14, minHeight: 44, minWidth: 120, alignItems: 'center' },
  quietText: { fontFamily: 'Inter_500Medium', fontSize: 15 },
  alt: {
    marginTop: 8,
    minHeight: 44,
    paddingHorizontal: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  altText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    textDecorationLine: 'underline',
    textDecorationStyle: 'solid',
  },
  alts: { marginTop: 8, marginBottom: 4, width: '100%' },
  altsTitle: {
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
    letterSpacing: 0.2,
    marginBottom: 4,
  },
  altRow: {
    paddingVertical: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  altRowTitle: { fontFamily: 'Inter_500Medium', fontSize: 14 },
  altRowSub: { fontFamily: 'Inter_400Regular', fontSize: 12, marginTop: 2 },
  more: { marginTop: 22, paddingBottom: 8 },
  moreTitle: {
    fontFamily: 'Fraunces_400Regular_Italic',
    fontStyle: 'italic',
    fontSize: 17,
    marginBottom: 6,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 60,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingVertical: 8,
  },
  iconSlot: { width: 22, height: 22, alignItems: 'center', justifyContent: 'center' },
  iconRing: { borderWidth: 1.4, position: 'absolute' },
  iconDot: { position: 'absolute', width: 4, height: 4, borderRadius: 2 },
  navCopy: { flex: 1 },
  navText: { fontFamily: 'Inter_500Medium', fontSize: 15, letterSpacing: -0.1 },
  navSub: { fontFamily: 'Inter_400Regular', fontSize: 12, marginTop: 2 },
  chev: { fontSize: 18, fontFamily: 'Inter_400Regular' },
})
