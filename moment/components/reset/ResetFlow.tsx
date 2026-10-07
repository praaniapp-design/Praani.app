/**
 * Guided-reset flow on the Moment screen: pick → (chip reply) → play → outcome.
 * All routing goes through moment/logic/routeReset (single picker).
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { Atmosphere } from '../Atmosphere'
import { Orb } from '../Orb'
import { BeginButton } from './BeginButton'
import { fmtDuration } from '../../utils/duration'
import { Pill } from './Pill'
import { ProgressRing } from './ProgressRing'
import { useResetPlayer } from './useResetPlayer'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { injectMomentCss } from '../../css/injectMomentCss'
import { CHIPS_VISIBLE, RESET_BY_ID, type IntentChip, type ResetTrack } from '../../content/resets'
import { availableChips, nextRelated, pickReset, trackForIntent } from '../../logic/routeReset'
import { doneTodaySet, loadResetLog, recordCompletion, recordOutcome, type ResetEntry } from '../../state/resetStore'
import { FONT, RESET_PALETTE as P } from '../../theme/resetPalette'

type Phase = 'pick' | 'reply' | 'play' | 'outcome' | 'done'

const BLOCK_LABEL = { morning: 'This morning', midday: 'Midday', afternoon: 'This afternoon', evening: 'This evening', night: 'Tonight' } as const

const mmss = (ms: number) => fmtDuration(ms / 1000)
const aboutLabel = (sec: number) => (sec < 75 ? 'About a minute' : 'About a minute and a half')

type Props = {
  /** Start directly in play (from Explore). */
  initialTrackId?: string
  /** Open chips first (from Home "Tell Praani"). */
  openChips?: boolean
  onExplore?: () => void
  /** Testing / screenshots — fixed clock. */
  now?: Date
}

export function ResetFlow({ initialTrackId, openChips, onExplore, now: nowProp }: Props) {
  const reduced = useReducedMotion()
  const [log, setLog] = useState<ResetEntry[]>([])
  const [phase, setPhase] = useState<Phase>('pick')
  const [track, setTrack] = useState<ResetTrack | null>(null)
  const [chip, setChip] = useState<IntentChip | null>(null)
  const [chipsOpen, setChipsOpen] = useState(!!openChips)
  const [chipsMore, setChipsMore] = useState(false)
  const [offer, setOffer] = useState<ResetTrack | null>(null)
  const now = nowProp ?? new Date()
  const done = useMemo(() => doneTodaySet(log, now), [log, now.getDate()]) // eslint-disable-line react-hooks/exhaustive-deps
  const pick = useMemo(() => pickReset(now, done), [done, now.getHours()]) // eslint-disable-line react-hooks/exhaustive-deps
  const chips = useMemo(() => availableChips(now), [now.getHours()]) // eslint-disable-line react-hooks/exhaustive-deps

  const onEnd = useCallback(() => {
    setPhase('outcome')
  }, [])
  const player = useResetPlayer(onEnd)

  useEffect(() => { injectMomentCss(); loadResetLog().then(setLog) }, [])

  // record completion when a track ends
  const playingId = useRef<string | null>(null)
  useEffect(() => {
    if (phase === 'outcome' && playingId.current) {
      const id = playingId.current
      recordCompletion(id).then(setLog)
    }
  }, [phase])

  const play = useCallback((t: ResetTrack) => {
    setTrack(t); playingId.current = t.id; setPhase('play'); setOffer(null)
    void player.load(t.id, t.duration_sec)
  }, [player])

  useEffect(() => {
    if (initialTrackId && RESET_BY_ID[initialTrackId]) play(RESET_BY_ID[initialTrackId])
  }, [initialTrackId]) // eslint-disable-line react-hooks/exhaustive-deps

  const onChip = (c: IntentChip) => {
    const t = trackForIntent(c.id, now)
    if (!t) return
    setChip(c); setTrack(t); setPhase('reply')
  }

  const onOutcome = (o: 'better' | 'same' | 'else') => {
    if (track) recordOutcome(track.id, o).then(setLog)
    if (o === 'better') setPhase('done')
    else if (o === 'same') { setOffer(nextRelated(track!.id, new Set([...done, track!.id]))); }
    else { setChipsOpen(true); setChip(null); setPhase('pick') }
  }

  const backToPick = () => { void player.unload(); setPhase('pick'); setChip(null); setOffer(null) }

  // phase transition — fade + gentle rise/scale
  const t = useRef(new Animated.Value(1)).current
  useEffect(() => {
    if (reduced) { t.setValue(1); return }
    t.setValue(0)
    Animated.timing(t, { toValue: 1, duration: 720, easing: Easing.bezier(0.16, 1, 0.3, 1), useNativeDriver: Platform.OS !== 'web' }).start()
  }, [phase, offer, reduced, t])
  const enter = {
    opacity: t,
    transform: [
      { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) },
      { scale: t.interpolate({ inputRange: [0, 1], outputRange: [0.985, 1] }) },
    ],
  }

  // sphere breath — runs only while voice plays
  const breath = useRef(new Animated.Value(0)).current
  const playing = phase === 'play' && player.state === 'playing'
  useEffect(() => {
    if (!playing || reduced) { Animated.timing(breath, { toValue: 0, duration: 900, useNativeDriver: Platform.OS !== 'web' }).start(); return }
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(breath, { toValue: 1, duration: 4200, easing: Easing.bezier(0.42, 0, 0.38, 1), useNativeDriver: Platform.OS !== 'web' }),
      Animated.timing(breath, { toValue: 0, duration: 5800, easing: Easing.bezier(0.45, 0, 0.4, 1), useNativeDriver: Platform.OS !== 'web' }),
    ]))
    loop.start()
    return () => loop.stop()
  }, [playing, reduced, breath])
  const orbScale = breath.interpolate({ inputRange: [0, 1], outputRange: [phase === 'play' ? 0.86 : 1, phase === 'play' ? 0.93 : 1] })

  const SPH = 300
  const progress = player.dur ? player.pos / player.dur : 0
  const hero = phase === 'pick' ? pick.hero : track ?? pick.hero

  return (
    <View style={s.root} testID={`reset-flow-${phase}`}>
      <Atmosphere palette={P} band="night" />
      <View style={s.top}>
        <Text style={s.kicker}>{phase === 'play' ? 'Reset' : BLOCK_LABEL[pick.block]}</Text>
        {phase !== 'pick' ? (
          <Pressable onPress={backToPick} accessibilityRole="button" accessibilityLabel="Close" style={s.close}>
            <Text style={s.closeT}>Close</Text>
          </Pressable>
        ) : onExplore ? (
          <Pressable onPress={onExplore} accessibilityRole="button" style={s.close}><Text style={s.closeT}>Explore</Text></Pressable>
        ) : null}
      </View>

      <View style={[s.stage, { height: SPH }]}>
        {phase === 'play' ? <ProgressRing size={SPH - 24} progress={progress} color="rgba(225,236,226,.85)" track="rgba(225,236,226,.10)" /> : null}
        <Animated.View style={{ transform: [{ scale: orbScale }] }}>
          <Orb palette={P} size={232} night dim={phase === 'play' && player.state === 'paused'} flare={phase === 'done'} />
        </Animated.View>
      </View>

      <Animated.View style={[s.body, enter]} key={phase + (offer?.id ?? '')}>
        {phase === 'pick' ? (
          <>
            <Text style={s.cap}>{pick.promoted ? 'Next for you' : 'For right now'} · {aboutLabel(hero.duration_sec)}</Text>
            <Text style={s.title} accessibilityRole="header">{hero.title}</Text>
            <View style={s.acts}>
              <BeginButton duration={fmtDuration(hero.duration_sec)} onPress={() => play(hero)} accessibilityLabel={`Begin ${hero.title}, ${fmtDuration(hero.duration_sec)}`} testID="reset-begin" />
            </View>
            <View style={s.alts}>
              {pick.alts.map((a) => (
                <Pressable key={a.id} onPress={() => play(a)} style={s.altRow} accessibilityRole="button" accessibilityLabel={a.title}>
                  <Text style={s.altT}>{a.title}</Text>
                  <Text style={s.altD}>{mmss(a.duration_sec * 1000)}</Text>
                </Pressable>
              ))}
              <Pressable onPress={() => play(pick.quick)} style={[s.altRow, s.quickRow]} accessibilityRole="button" accessibilityLabel={pick.quick.title}>
                <Text style={[s.altT, s.quickT]}>{pick.quick.title}</Text>
                <Text style={s.altD}>always here</Text>
              </Pressable>
            </View>
            <View style={s.chipsWrap}>
              <Pressable onPress={() => setChipsOpen((v) => !v)} accessibilityRole="button">
                <Text style={s.mind}>What's on your mind?</Text>
              </Pressable>
              {chipsOpen ? (
                <View style={s.chips} testID="reset-chips">
                  {(chipsMore ? chips : chips.slice(0, CHIPS_VISIBLE)).map((c) => (
                    <Pill key={c.id} label={c.label} onPress={() => onChip(c)} testID={`chip-${c.id}`} />
                  ))}
                  {chips.length > CHIPS_VISIBLE ? (
                    <Pressable onPress={() => setChipsMore((v) => !v)} accessibilityRole="button" style={s.more} testID="chips-more">
                      <Text style={s.moreT}>{chipsMore ? 'Fewer' : `More · ${chips.length - CHIPS_VISIBLE}`}</Text>
                    </Pressable>
                  ) : null}
                </View>
              ) : null}
            </View>
          </>
        ) : null}

        {phase === 'reply' && chip && track ? (
          <>
            <Text style={s.reply}>{chip.reply}</Text>
            <Text style={s.cap}>{aboutLabel(track.duration_sec)}</Text>
            <Text style={s.title}>{track.title}</Text>
            <View style={s.acts}><BeginButton duration={fmtDuration(track.duration_sec)} onPress={() => play(track)} /></View>
            <Pressable onPress={backToPick} style={s.quiet}><Text style={s.quietT}>Something else</Text></Pressable>
          </>
        ) : null}

        {phase === 'play' && track ? (
          <>
            <Text style={s.title}>{track.title}</Text>
            {player.state === 'error' ? (
              <>
                <Text style={s.cap}>The audio didn't come through. Give it another try?</Text>
                <View style={s.row}>
                  <Pill label="Try again" strong onPress={() => play(track)} />
                  <Pill label="60-Second Reset" onPress={() => play(RESET_BY_ID['60-second-reset'])} />
                </View>
              </>
            ) : (
              <>
                <Text style={s.cap}>{player.state === 'loading' ? 'Settling in…' : `${mmss(player.dur - player.pos)} left`}</Text>
                <View style={s.row}>
                  <Pill
                    label={player.state === 'paused' ? 'Resume' : 'Pause'}
                    onPress={player.state === 'paused' ? player.resume : player.pause}
                  />
                </View>
              </>
            )}
          </>
        ) : null}

        {phase === 'outcome' ? (
          offer ? (
            <>
              <Text style={s.reply}>Let's try one more angle.</Text>
              <Text style={s.cap}>{aboutLabel(offer.duration_sec)}</Text>
              <Text style={s.title}>{offer.title}</Text>
              <View style={s.acts}><BeginButton duration={fmtDuration(offer.duration_sec)} onPress={() => play(offer)} /></View>
              <Pressable onPress={backToPick} style={s.quiet}><Text style={s.quietT}>Not now</Text></Pressable>
            </>
          ) : (
            <>
              <Text style={s.title}>How do you feel now?</Text>
              <View style={[s.row, { marginTop: 22 }]}>
                <Pill label="Better" strong onPress={() => onOutcome('better')} testID="outcome-better" />
                <Pill label="About the same" onPress={() => onOutcome('same')} testID="outcome-same" />
                <Pill label="Something else" onPress={() => onOutcome('else')} testID="outcome-else" />
              </View>
            </>
          )
        ) : null}

        {phase === 'done' ? (
          <>
            <Text style={s.title}>Good. Back to what matters.</Text>
            <Pressable onPress={backToPick} style={s.quiet}><Text style={s.quietT}>Done</Text></Pressable>
          </>
        ) : null}
      </Animated.View>
    </View>
  )
}

const s = StyleSheet.create({
  root: { flex: 1, minHeight: '100%' as unknown as number, paddingHorizontal: 24, paddingBottom: 32, overflow: 'hidden' },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', height: 44, marginTop: 6 },
  kicker: { color: P.muted, fontFamily: FONT.uiBold, fontSize: 10.5, letterSpacing: 1.8, textTransform: 'uppercase' },
  close: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 6 },
  closeT: { color: P.muted, fontFamily: FONT.ui, fontSize: 13.5 },
  stage: { alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  body: { alignItems: 'center', maxWidth: 430, width: '100%', alignSelf: 'center' },
  cap: { color: P.muted, fontFamily: FONT.uiBold, fontSize: 11, letterSpacing: 1.5, textTransform: 'uppercase', marginTop: 10, textAlign: 'center' },
  title: { color: P.ink, fontFamily: FONT.display, fontSize: 31, lineHeight: 37, letterSpacing: -0.7, textAlign: 'center', marginTop: 10, paddingHorizontal: 6 },
  reply: { color: P.ink, opacity: 0.86, fontFamily: FONT.displayItalic, fontStyle: 'italic', fontSize: 17, lineHeight: 24, textAlign: 'center', paddingHorizontal: 12 },
  acts: { marginTop: 24, alignItems: 'center' },
  alts: { marginTop: 22, width: '100%' },
  altRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingVertical: 13, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: P.line },
  altT: { color: P.ink, fontFamily: FONT.display, fontSize: 16.5, letterSpacing: -0.2, flex: 1, paddingRight: 12 },
  altD: { color: P.muted, fontFamily: FONT.ui, fontSize: 12 },
  quickRow: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: P.line },
  quickT: { fontFamily: FONT.displayItalic, fontStyle: 'italic' },
  chipsWrap: { marginTop: 26, width: '100%', alignItems: 'center' },
  mind: { color: P.ink, fontFamily: FONT.displayItalic, fontStyle: 'italic', fontSize: 18, paddingVertical: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 10 },
  more: { minHeight: 40, paddingHorizontal: 14, justifyContent: 'center' },
  moreT: { color: P.muted, fontFamily: FONT.displayItalic, fontStyle: 'italic', fontSize: 14.5, textDecorationLine: 'underline', textDecorationColor: 'rgba(225,236,226,.3)' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginTop: 18 },
  quiet: { minHeight: 44, justifyContent: 'center', marginTop: 8 },
  quietT: { color: P.muted, fontFamily: FONT.ui, fontSize: 14 },
})
