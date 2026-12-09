/**
 * Guided-reset flow on the Moment screen: pick → (chip reply) → play → outcome.
 * All routing goes through moment/logic/routeReset (single picker).
 */
import {
  earbudsMomentShown,
  onEarbudsMoment,
  showPostResetInvite,
} from '../../../components/billing/earbudsSession'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native'
import {
  BudsHint,
  MindHeroCard,
  MomentAura,
  SphereStage,
  Stagger,
  injectPremiumCss,
} from './premium'
import { Orb } from '../Orb'
import { EarbudsAfterSessionCard } from '../../../components/earbuds/promo/EarbudsAfterSessionCard'
import { InstallAfterSessionCard } from '../../../components/pwa/InstallAfterSessionCard'
import { usePwaInstall } from '../../../hooks/usePwaInstall'
import { ShareResetSheet } from '../../../components/ShareResetSheet'
import { isShareableReset } from '../../../services/share/resetLink'
import { BeginButton } from './BeginButton'
import { useEntitlement } from '../../../hooks/useEntitlement'
import { openMembershipScreen } from '../../../services/billing/membershipNav'
import { canPlayReset, entitlementOpen } from '../../logic/access'
import { fmtDuration } from '../../utils/duration'
import { PlaybackControls } from './PlaybackControls'
import { Pill } from './Pill'
import { ProgressRing } from './ProgressRing'
import { useResetPlayer } from './useResetPlayer'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { injectMomentCss } from '../../css/injectMomentCss'
import { RESETS, RESET_BY_ID, type IntentChip, type ResetTrack } from '../../content/resets'
import { nextRelated, pickReset } from '../../logic/routeReset'
import { pickReason } from '../../logic/reason'
import { proofChips } from '../../logic/proof'
import {
  takeBudsHint,
  doneTodaySet,
  loadResetLog,
  recordCompletion,
  recordOutcome,
  type ResetEntry,
} from '../../state/resetStore'
import { FONT, RESET_PALETTE as P } from '../../theme/resetPalette'
import { NavigationContext } from '@react-navigation/native'
import { useAppDispatch } from '../../../hooks/useAppDispatch'
import { useAppSelector } from '../../../hooks/useAppSelector'
import { completeSession } from '../../../redux/yogaSlice'
import {
  markFirstCompletionDeferred,
  queueFirstCompletion,
} from '../../../redux/membershipPromptSlice'

type Phase = 'pick' | 'reply' | 'play' | 'outcome' | 'done'

const BLOCK_LABEL = {
  morning: 'This morning',
  midday: 'Midday',
  afternoon: 'This afternoon',
  evening: 'This evening',
  night: 'Tonight',
} as const

/** Split title so the last word can carry an italic accent (text stays exact). */
function splitAccent(title: string): [string, string] {
  const i = title.lastIndexOf(' ')
  return i < 0 ? ['', title] : [title.slice(0, i + 1), title.slice(i + 1)]
}
const aboutLabel = (sec: number) => (sec < 75 ? 'About a minute' : 'About a minute and a half')

type Props = {
  /** Start directly in play (from Explore). */
  initialTrackId?: string
  /** Open chips first (from Home "Tell Praani"). */
  openChips?: boolean
  onExplore?: () => void
  /** Testing / screenshots — fixed clock. */
  now?: Date
  /** Called once the user lands on the "Better" done screen. */
  onReachedDone?: () => void
  /** Opens the guided "What's on your mind?" flow. */
  onOpenMind?: () => void
  /** Close while playing (embedded use). Defaults to back-to-pick. */
  onClose?: () => void
  /** Outcome "Something else" (embedded use). Defaults to opening mind flow. */
  onElse?: () => void
  /** After "Better" → done (embedded use). */
  onDone?: () => void
  /** Mood chosen before this reset ("What's on your mind?"), stored with the completion. */
  moodBefore?: string
  /** Embedded use (programs): called when the track ends, instead of the outcome screen. */
  onFinished?: (trackId: string) => void
  /** Kicker while playing (programs: "Day 3 of 7"). */
  playKicker?: string
  /**
   * The caller already checked access for `initialTrackId` (a free program day, or the reset the picker chose).
   * Without it, ResetFlow gates paid library resets itself.
   */
  unlocked?: boolean
}

export function ResetFlow({
  initialTrackId,
  onExplore,
  now: nowProp,
  onOpenMind,
  onClose,
  onElse,
  onDone,
  moodBefore,
  onFinished,
  playKicker,
  onReachedDone,
  unlocked,
}: Props) {
  const ent = useEntitlement()
  const open = entitlementOpen(ent)
  const dispatch = useAppDispatch()
  const isMember = useAppSelector((st) => st.billing.isPro)
  const momentPending = useAppSelector((st) => st.membershipPrompt.pendingFirstCompletion)
  // The first "Better" queues the earbuds moment (once, ever) unless it was already shown.
  const momentWillShow = useAppSelector((st) => !st.membershipPrompt.firstCompletionShown)
  const [momentSeen, setMomentSeen] = useState(earbudsMomentShown)
  useEffect(() => onEarbudsMoment(() => setMomentSeen(true)), [])
  const { showHomeInstallCard: showInstallNudge } = usePwaInstall()
  const showInvite = showPostResetInvite({
    isMember,
    momentShownThisSession: momentSeen,
    momentPending,
    momentWillShow: momentWillShow && !onFinished,
  })
  const nav = React.useContext(NavigationContext)
  const reduced = useReducedMotion()
  const [log, setLog] = useState<ResetEntry[]>([])
  const [phase, setPhase] = useState<Phase>('pick')
  const [shareOpen, setShareOpen] = useState(false)
  const [track, setTrack] = useState<ResetTrack | null>(null)
  const [chip, setChip] = useState<IntentChip | null>(null)
  const [offer, setOffer] = useState<ResetTrack | null>(null)
  const now = nowProp ?? new Date()
  const done = useMemo(() => doneTodaySet(log, now), [log, now.getDate()]) // eslint-disable-line react-hooks/exhaustive-deps
  // Locked listeners are only ever offered free resets, so the hero is always one they can play.
  const library = useMemo(
    () => (open ? RESETS : RESETS.filter((t) => canPlayReset(t.id, ent))),
    [open, ent]
  )
  const nowHour = now.getHours()
  const nowDate = now.getDate()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const pick = useMemo(() => pickReset(now, done, library), [done, library, nowHour, nowDate])
  const reason = useMemo(() => pickReason(pick, now), [pick, now.getHours()]) // eslint-disable-line react-hooks/exhaustive-deps
  const proofs = useMemo(() => proofChips(log, now), [log]) // eslint-disable-line react-hooks/exhaustive-deps

  const onEnd = useCallback(() => {
    setPhase('outcome')
  }, [])
  const player = useResetPlayer(onEnd)

  useEffect(() => {
    injectMomentCss()
    injectPremiumCss()
    loadResetLog().then(setLog)
  }, [])

  // record completion when a track ends
  const playingId = useRef<string | null>(null)
  useEffect(() => {
    if (phase === 'outcome' && playingId.current) {
      const id = playingId.current
      playingId.current = null // log once per play
      const t = RESET_BY_ID[id]
      const sec = player.dur ? player.dur / 1000 : t?.duration_sec ?? 60
      recordCompletion(id, new Date(), { moodBefore, sec }).then(setLog)
      // Count it everywhere the app counts practice: Progress streak/sessions/minutes + soft membership invite.
      dispatch(
        completeSession({
          courseId: `reset:${id}`,
          completedAt: new Date().toISOString(),
          durationMinutes: Math.max(1, Math.round(sec / 60)),
          uniquePoseSlugs: 0,
          modality: 'meditate',
        })
      )
      dispatch(markFirstCompletionDeferred({ label: t?.title ?? 'Reset' }))
      if (onFinished) {
        void player.unload()
        onFinished(id)
      }
    }
  }, [phase]) // eslint-disable-line react-hooks/exhaustive-deps

  // Leaving the screen (tab bar, back, another route): pause the voice so nothing plays unseen.
  // The player stays on 'play' (paused) so coming back shows Resume and the outcome is not lost.
  const pauseRef = useRef(player.pause)
  pauseRef.current = player.pause
  useEffect(() => {
    if (!nav) {
      return
    }
    const unsub = nav.addListener('blur', () => pauseRef.current())
    return unsub
  }, [nav])

  const [budsHint, setBudsHint] = useState(false)
  const play = useCallback(
    (t: ResetTrack) => {
      if (!(unlocked && t.id === initialTrackId) && !canPlayReset(t.id, ent)) {
        // Paid reset: open membership. The screen stays where it is, so there is no dead end.
        openMembershipScreen()
        return
      }
      setTrack(t)
      playingId.current = t.id
      setPhase('play')
      setOffer(null)
      void takeBudsHint().then(setBudsHint)
      void player.load(t.id, t.duration_sec)
    },
    [player, unlocked, initialTrackId, ent]
  )

  useEffect(() => {
    if (initialTrackId && RESET_BY_ID[initialTrackId]) {
      play(RESET_BY_ID[initialTrackId])
    }
  }, [initialTrackId]) // eslint-disable-line react-hooks/exhaustive-deps

  const onOutcome = (o: 'better' | 'same' | 'else') => {
    if (track) {
      recordOutcome(track.id, o).then(setLog)
    }
    if (o === 'better') {
      setPhase('done')
      onReachedDone?.()
      // First-run: let "that was for me" land, then the earbuds moment (shown once; members never see it).
      if (!isMember && !onFinished) {
        setTimeout(
          () => dispatch(queueFirstCompletion({ label: track?.title ?? 'Reset' })),
          reduced ? 400 : 1600
        )
      }
    } else if (o === 'same') {
      // Offer a related reset the listener can actually play; otherwise the free quick reset.
      const skip = new Set([...done, track!.id])
      if (!open) {
        RESETS.forEach((t) => {
          if (!canPlayReset(t.id, ent)) skip.add(t.id)
        })
      }
      const rel = nextRelated(track!.id, skip, undefined, now)
      setOffer(open || canPlayReset(rel.id, ent) ? rel : pick.quick)
    } else if (onElse) {
      void player.unload()
      onElse()
    } else if (onOpenMind) {
      void player.unload()
      setPhase('pick')
      onOpenMind()
    } else {
      setChip(null)
      setPhase('pick')
    }
  }

  const backToPick = () => {
    void player.unload()
    if (onClose && phase !== 'done') {
      onClose()
      return
    }
    if (onDone && (phase === 'done' || (phase === 'outcome' && offer))) {
      onDone()
      return
    }
    setPhase('pick')
    setChip(null)
    setOffer(null)
  }

  // phase transition — fade + gentle rise/scale (native only; web stays visible to avoid opacity:0 stalls)
  const t = useRef(new Animated.Value(1)).current
  useEffect(() => {
    if (Platform.OS === 'web' || reduced) {
      t.setValue(1)
      return
    }
    t.setValue(0)
    Animated.timing(t, {
      toValue: 1,
      duration: 720,
      easing: Easing.bezier(0.16, 1, 0.3, 1),
      useNativeDriver: true,
    }).start()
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
    if (!playing || reduced) {
      Animated.timing(breath, {
        toValue: 0,
        duration: 900,
        useNativeDriver: Platform.OS !== 'web',
      }).start()
      return
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(breath, {
          toValue: 1,
          duration: 4200,
          easing: Easing.bezier(0.42, 0, 0.38, 1),
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(breath, {
          toValue: 0,
          duration: 5800,
          easing: Easing.bezier(0.45, 0, 0.4, 1),
          useNativeDriver: Platform.OS !== 'web',
        }),
      ])
    )
    loop.start()
    return () => loop.stop()
  }, [playing, reduced, breath])
  const orbScale = breath.interpolate({
    inputRange: [0, 1],
    outputRange: [phase === 'play' ? 0.86 : 1, phase === 'play' ? 0.93 : 1],
  })

  const win = useWindowDimensions()
  const short = win.height < 780
  const tiny = win.height < 700
  const narrow = win.width < 380
  // Done + earbuds card: compact orb so Share and Done stay above the tab bar.
  const compactDone = phase === 'done' && (showInvite || showInstallNudge)
  const SPH =
    phase === 'pick' ? (tiny ? 132 : short ? 150 : 210) : compactDone ? 150 : short ? 250 : 300
  const progress = player.dur ? player.pos / player.dur : 0
  const hero = phase === 'pick' ? pick.hero : track ?? pick.hero

  return (
    <View style={s.root} testID={`reset-flow-${phase}`}>
      <MomentAura reduced={reduced} />
      <View style={s.top}>
        <View style={s.kickRow}>
          <View style={s.kickDot} />
          <Text style={s.kicker}>
            {phase === 'play'
              ? playKicker ?? 'Reset'
              : pick.slot === 'weekly'
              ? now.getDay() === 1
                ? 'Monday morning'
                : 'Before Monday'
              : BLOCK_LABEL[pick.block]}
          </Text>
        </View>
        {phase !== 'pick' ? (
          <Pressable
            onPress={backToPick}
            accessibilityRole="button"
            accessibilityLabel="Close"
            style={s.close}
          >
            <Text style={s.closeT}>Close</Text>
          </Pressable>
        ) : onExplore ? (
          <Pressable onPress={onExplore} accessibilityRole="button" style={s.close}>
            <Text style={s.closeT}>Explore</Text>
          </Pressable>
        ) : null}
      </View>

      {phase === 'pick' ? (
        <Stagger i={0} reduced={reduced}>
          <SphereStage size={tiny ? 96 : short ? 112 : 170} height={SPH} reduced={reduced}>
            <Orb palette={P} size={tiny ? 96 : short ? 112 : 170} night />
          </SphereStage>
        </Stagger>
      ) : (
        <View style={[s.stage, { height: SPH }]}>
          {phase === 'play' ? (
            <ProgressRing
              size={SPH - 24}
              progress={progress}
              color="rgba(225,236,226,.85)"
              track="rgba(225,236,226,.10)"
            />
          ) : null}
          <Animated.View style={{ transform: [{ scale: orbScale }] }}>
            <Orb
              palette={P}
              size={compactDone ? 120 : 232}
              night
              dim={phase === 'play' && player.state === 'paused'}
              flare={phase === 'done'}
            />
          </Animated.View>
        </View>
      )}

      <Animated.View style={[s.body, enter]} key={phase + (offer?.id ?? '')}>
        {phase === 'pick' ? (
          <>
            <Stagger i={1} reduced={reduced} style={{ alignItems: 'center', width: '100%' }}>
              <View style={s.eyebrowRow}>
                <Text style={s.eyebrow} testID="pick-picked">
                  {reason.picked}
                </Text>
              </View>
              <Text
                style={[
                  s.title,
                  s.titleHero,
                  short && { fontSize: 26, lineHeight: 30, marginTop: 6 },
                ]}
                accessibilityRole="header"
                accessibilityLabel={hero.title}
              >
                {splitAccent(hero.title)[0]}
                <Text style={s.titleAccent}>{splitAccent(hero.title)[1]}</Text>
              </Text>
              <Text style={s.because} testID="pick-because">
                {reason.because}
              </Text>
            </Stagger>
            <Stagger i={2} reduced={reduced} style={{ marginTop: short ? 12 : 18 }}>
              <BeginButton
                duration={fmtDuration(hero.duration_sec)}
                onPress={() => play(hero)}
                accessibilityLabel={`Begin ${hero.title}, ${fmtDuration(hero.duration_sec)}`}
                testID="reset-begin"
              />
            </Stagger>
            {onOpenMind ? (
              <Stagger
                i={3}
                reduced={reduced}
                style={{ width: '100%', marginTop: short ? 14 : 26 }}
              >
                <MindHeroCard onPress={onOpenMind} compact={narrow || short} />
              </Stagger>
            ) : null}
            {/* One headline, one Begin, one mind card. Alternatives live on Explore. */}
          </>
        ) : null}

        {phase === 'reply' && chip && track ? (
          <>
            <Text style={s.reply}>{chip.reply}</Text>
            <Text style={s.cap}>{aboutLabel(track.duration_sec)}</Text>
            <Text style={s.title}>{track.title}</Text>
            <View style={s.acts}>
              <BeginButton duration={fmtDuration(track.duration_sec)} onPress={() => play(track)} />
            </View>
            <Pressable onPress={backToPick} style={s.quiet}>
              <Text style={s.quietT}>Something else</Text>
            </Pressable>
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
                  <Pill
                    label={`${pick.quick.title} · ${fmtDuration(pick.quick.duration_sec)}`}
                    onPress={() => play(pick.quick)}
                  />
                </View>
              </>
            ) : (
              <>
                {player.state === 'loading' ? <Text style={s.cap}>Settling in…</Text> : null}
                {budsHint ? <BudsHint member={isMember} /> : null}
                <PlaybackControls
                  state={player.state}
                  pos={player.pos}
                  dur={player.dur}
                  onPause={player.pause}
                  onResume={player.resume}
                  onBack={() => void player.back()}
                />
              </>
            )}
          </>
        ) : null}

        {phase === 'outcome' && onFinished ? null : phase === 'outcome' ? (
          offer ? (
            <>
              <Text style={s.reply}>Let's try one more angle.</Text>
              <Text style={s.cap}>{aboutLabel(offer.duration_sec)}</Text>
              <Text style={s.title}>{offer.title}</Text>
              <View style={s.acts}>
                <BeginButton
                  duration={fmtDuration(offer.duration_sec)}
                  onPress={() => play(offer)}
                />
              </View>
              <Pressable onPress={backToPick} style={s.quiet}>
                <Text style={s.quietT}>Not now</Text>
              </Pressable>
            </>
          ) : (
            <>
              <Text style={s.title}>How do you feel now?</Text>
              <View style={[s.row, { marginTop: 22 }]}>
                <Pill
                  label="Better"
                  strong
                  onPress={() => onOutcome('better')}
                  testID="outcome-better"
                />
                <Pill
                  label="About the same"
                  onPress={() => onOutcome('same')}
                  testID="outcome-same"
                />
                <Pill
                  label="Something else"
                  onPress={() => onOutcome('else')}
                  testID="outcome-else"
                />
              </View>
            </>
          )
        ) : null}

        {phase === 'done' ? (
          <>
            <Text style={s.title}>Good. Back to what matters.</Text>
            {proofs.length ? (
              <View style={s.proofRow} testID="post-reset-proof">
                {proofs.map((p) => (
                  <View key={p.id} style={s.proof}>
                    <Text style={s.proofT}>{p.text}</Text>
                  </View>
                ))}
              </View>
            ) : null}
            {showInstallNudge ? (
              <InstallAfterSessionCard style={{ marginTop: 18, marginBottom: 6 }} />
            ) : showInvite ? (
              <EarbudsAfterSessionCard
                onJoin={() => nav?.navigate('KitJoin' as never)}
                style={{ marginTop: 18, marginBottom: 6 }}
              />
            ) : null}
            {track && isShareableReset(track.id) ? (
              <Pressable
                onPress={() => setShareOpen(true)}
                style={s.quiet}
                accessibilityRole="button"
                accessibilityLabel="Share this reset with a colleague"
                testID="post-reset-share"
              >
                <Text style={s.quietT}>Share this reset</Text>
              </Pressable>
            ) : null}
            <Pressable onPress={backToPick} style={s.quiet}>
              <Text style={s.quietT}>Done</Text>
            </Pressable>
          </>
        ) : null}
        {track ? (
          <ShareResetSheet
            trackId={track.id}
            visible={shareOpen}
            onClose={() => setShareOpen(false)}
          />
        ) : null}
      </Animated.View>
    </View>
  )
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    minHeight: '100%' as unknown as number,
    paddingHorizontal: 22,
    paddingBottom: 28,
    overflow: 'hidden',
    backgroundColor: '#0B1411',
    ...(Platform.OS === 'web'
      ? ({ paddingTop: 'max(14px, env(safe-area-inset-top))' } as object)
      : { paddingTop: 10 }),
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: 40,
    marginTop: 2,
    zIndex: 2,
  },
  kicker: {
    color: P.muted,
    fontFamily: FONT.uiBold,
    fontSize: 11,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
  },
  close: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 6 },
  closeT: { color: P.muted, fontFamily: FONT.ui, fontSize: 14 },
  stage: { alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  body: { alignItems: 'center', maxWidth: 430, width: '100%', alignSelf: 'center' },
  cap: {
    color: P.muted,
    fontFamily: FONT.uiBold,
    fontSize: 11,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginTop: 10,
    textAlign: 'center',
  },
  title: {
    color: P.ink,
    fontFamily: FONT.display,
    fontSize: 31,
    lineHeight: 37,
    letterSpacing: -0.7,
    textAlign: 'center',
    marginTop: 10,
    paddingHorizontal: 6,
  },
  reply: {
    color: P.ink,
    opacity: 0.86,
    fontFamily: FONT.displayItalic,
    fontStyle: 'italic',
    fontSize: 17,
    lineHeight: 24,
    textAlign: 'center',
    paddingHorizontal: 12,
  },
  acts: { marginTop: 24, alignItems: 'center' },
  alts: { marginTop: 22, width: '100%' },
  altRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingVertical: 13,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: P.line,
  },
  altT: {
    color: P.ink,
    fontFamily: FONT.display,
    fontSize: 16.5,
    letterSpacing: -0.2,
    flex: 1,
    paddingRight: 12,
  },
  altD: { color: P.muted, fontFamily: FONT.ui, fontSize: 14 },
  quickRow: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: P.line },
  quickT: { fontFamily: FONT.displayItalic, fontStyle: 'italic' },
  kickRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  kickDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#E9C98B',
    ...(Platform.OS === 'web' ? ({ boxShadow: '0 0 8px rgba(216,168,120,.8)' } as object) : {}),
  },
  because: {
    color: 'rgba(225,236,226,.66)',
    fontFamily: FONT.displayItalic,
    fontStyle: 'italic',
    fontSize: 14.5,
    textAlign: 'center',
    marginTop: 6,
  },
  invite: {
    marginTop: 22,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 20,
    maxWidth: 360,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(233,201,139,.32)',
    backgroundColor: 'rgba(233,201,139,.06)',
  },
  inviteEye: {
    color: 'rgba(233,201,139,.8)',
    fontFamily: FONT.uiBold,
    fontSize: 11,
    letterSpacing: 2,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  inviteT: {
    color: P.ink,
    fontFamily: FONT.display,
    fontSize: 16,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: 6,
  },
  inviteCta: {
    color: 'rgba(225,236,226,.62)',
    fontFamily: FONT.ui,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
  },
  proofRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginTop: 16,
  },
  proof: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(159,208,176,.10)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(159,208,176,.35)',
  },
  proofT: { color: '#8FD1A8', fontFamily: FONT.ui, fontSize: 14 },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  eyebrow: {
    color: 'rgba(233,201,139,.72)',
    fontFamily: FONT.uiBold,
    fontSize: 11,
    letterSpacing: 2.4,
    textTransform: 'uppercase',
  },
  eyeDot: { width: 3, height: 3, borderRadius: 2, backgroundColor: 'rgba(233,201,139,.6)' },
  titleHero: {
    fontSize: 30,
    lineHeight: 34,
    letterSpacing: -0.9,
    marginTop: 10,
    textShadowColor: 'rgba(150,230,190,.28)',
    textShadowRadius: 18,
    textShadowOffset: { width: 0, height: 0 },
  },
  titleAccent: { fontFamily: FONT.displayItalic, fontStyle: 'italic', color: '#8FD1A8' },
  chipRow: { flexDirection: 'row', gap: 10, marginTop: 14, width: '100%' },
  signature: {
    marginTop: 26,
    color: 'rgba(225,236,226,.42)',
    fontFamily: FONT.displayItalic,
    fontStyle: 'italic',
    fontSize: 14,
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  sigDim: { color: 'rgba(225,236,226,.28)' },
  titleCompact: { fontSize: 27, lineHeight: 33, marginTop: 6 },
  mindCard: {
    marginTop: 26,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 22,
    paddingHorizontal: 22,
    borderRadius: 26,
    overflow: 'hidden',
    backgroundColor: 'rgba(207,230,213,.07)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(207,230,213,.26)',
  },
  mindGlow: {
    position: 'absolute',
    right: -70,
    top: -90,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(111,190,150,.16)',
  },
  mindT: {
    color: P.ink,
    fontFamily: FONT.display,
    fontSize: 25,
    lineHeight: 30,
    letterSpacing: -0.5,
  },
  mindS: {
    color: P.muted,
    fontFamily: FONT.displayItalic,
    fontStyle: 'italic',
    fontSize: 14.5,
    marginTop: 4,
  },
  mindArrow: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(207,230,213,.12)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(207,230,213,.3)',
  },
  mindArrowT: { color: P.ink, fontSize: 18 },
  quickRowWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
    maxWidth: '100%',
  },
  quickLink: {
    color: P.muted,
    fontFamily: FONT.displayItalic,
    fontStyle: 'italic',
    fontSize: 15,
    textDecorationLine: 'underline',
    textDecorationColor: 'rgba(225,236,226,.25)',
  },
  sep: { color: P.muted, marginHorizontal: 10 },
  chipsWrap: { marginTop: 26, width: '100%', alignItems: 'center' },
  mind: {
    color: P.ink,
    fontFamily: FONT.displayItalic,
    fontStyle: 'italic',
    fontSize: 18,
    paddingVertical: 8,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginTop: 10,
  },
  more: { minHeight: 40, paddingHorizontal: 14, justifyContent: 'center' },
  moreT: {
    color: P.muted,
    fontFamily: FONT.displayItalic,
    fontStyle: 'italic',
    fontSize: 14.5,
    textDecorationLine: 'underline',
    textDecorationColor: 'rgba(225,236,226,.3)',
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginTop: 18 },
  quiet: { minHeight: 44, justifyContent: 'center', marginTop: 8 },
  quietT: { color: P.muted, fontFamily: FONT.ui, fontSize: 14 },
})
