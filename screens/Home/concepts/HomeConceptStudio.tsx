import { useFocusEffect, useNavigation } from '@react-navigation/native'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native'
import { useSharedValue } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import type { StackNavigationProp } from '@react-navigation/stack'
import { HomeConceptShell } from '../../../components/home/concepts/HomeConceptShell'
import { StudioHeader } from '../../../components/home/studio/StudioHeader'
import { MembershipGuestStrip } from '../../../components/billing/MembershipGuestStrip'
import { MobileVerifyNudgeStrip } from '../../../components/billing/MobileVerifyNudgeStrip'
import { BillingSyncErrorStrip } from '../../../components/billing/BillingSyncErrorStrip'
import { HomeMindCard } from '../../../components/home/HomeMindCard'
import { HomeResetHero } from '../../../components/home/v2/HomeResetHero'
import { HomeProgramCard } from '../../../components/home/v2/HomeProgramCard'
import { HomeMovementRow } from '../../../components/home/v2/HomeMovementRow'
import { HomeStudioTheme } from '../../../constants/HomeStudioTheme'
import { tabBarFloatingBottomInset } from '../../../constants/TabTheme'
import { useAppDispatch } from '../../../hooks/useAppDispatch'
import { useAppSelector } from '../../../hooks/useAppSelector'
import { useEntitlements } from '../../../hooks/useEntitlements'
import { useHomeConceptNav } from '../../../hooks/useHomeConceptNav'
import { useHomeConceptState } from '../../../hooks/useHomeConceptState'
import { releaseDeferredFirstCompletion, selectShowMobileNudge } from '../../../redux/membershipPromptSlice'
import { isBillingExplicitlyDisabled } from '../../../services/billing/billingConfig'
import { selectPhoneTrust } from '../../../services/billing/phoneTrust'
import type { HomeParamList } from '../../../types'
import { FIRST_PROGRAM_ID, PROGRAM_BY_ID } from '../../../moment/content/programs'
import { programStatus } from '../../../moment/logic/programs'
import { proofChips } from '../../../moment/logic/proof'
import { pickReason } from '../../../moment/logic/reason'
import { pickReset } from '../../../moment/logic/routeReset'
import { loadPrograms, type ProgramState } from '../../../moment/state/programStore'
import { doneTodaySet, loadResetLog, takeMindOnboardPending, type ResetEntry } from '../../../moment/state/resetStore'
import { qaNow } from '../../../moment/utils/qaNow'

function phaseAt(d: Date): typeof TIME_PHASES[number] {
  const h = d.getHours()
  return h >= 5 && h < 11 ? 'morning' : h < 17 && h >= 11 ? 'afternoon' : h >= 17 && h < 21 ? 'evening' : 'night'
}
const TIME_PHASES = ['morning', 'afternoon', 'evening', 'night'] as const

type Props = {
  navigation: StackNavigationProp<HomeParamList, 'HomeScreen'>
}

const TIME_LINE = {
  morning: 'Before the day gets loud, one minute.',
  midday: 'Halfway through. One minute to reset.',
  afternoon: 'Afternoon dip? One minute is enough.',
  evening: 'Leave work at work. One minute.',
  night: 'Let today end. One minute.',
} as const

/**
 * Home v2 — four blocks, in order: greeting + the one reset Praani picked + "What's on your mind?";
 * the program card; today's movement. Everything else lives in Explore or You.
 */
export default function HomeConceptStudio({ navigation: _navigation }: Props): React.ReactElement {
  const insets = useSafeAreaInsets()
  const dispatch = useAppDispatch()
  const navigation = useNavigation()
  const { height: windowHeight, width: windowWidth } = useWindowDimensions()
  const { displayName } = useEntitlements()
  const { navigateMain, openModality } = useHomeConceptNav()
  const { dayPhase, currentStreak, daysThisWeek, completedSessions } = useHomeConceptState()
  const compact = windowHeight < 760
  const scrollY = useSharedValue(0)
  const [now, setNow] = useState(() => qaNow() ?? new Date())
  const [log, setLog] = useState<ResetEntry[]>([])
  const [programs, setPrograms] = useState<ProgramState | null>(null)

  useFocusEffect(
    useCallback(() => {
      setNow(qaNow() ?? new Date())
      void loadResetLog().then(setLog)
      void loadPrograms().then((p) => setPrograms({ ...p }))
    }, [])
  )

  const pick = useMemo(() => pickReset(now, doneTodaySet(log, now)), [now, log])
  const reason = useMemo(() => pickReason(pick, now), [pick, now])
  const proofs = useMemo(() => proofChips(log, now), [log, now])

  const program = PROGRAM_BY_ID[programs?.active ?? FIRST_PROGRAM_ID] ?? PROGRAM_BY_ID[FIRST_PROGRAM_ID]
  const enrollment = programs?.enrollments[program.id]
  const pst = programStatus(program, enrollment, now)
  // Invite only after a first finished reset; once enrolled, always show progress.
  const showProgram = !!enrollment || log.length > 0

  const phoneTrust = useAppSelector(selectPhoneTrust)
  const isPro = useAppSelector((s) => s.billing.isPro)
  const homeStripDismissed = useAppSelector((s) => {
    const until = s.membershipPrompt.homeStripDismissedUntil
    return until != null && Date.now() < until
  })
  const showMobileNudge = useAppSelector(selectShowMobileNudge)
  const previewSoftGates = isBillingExplicitlyDisabled()
  const showPlansLine = !isPro && !homeStripDismissed && (completedSessions.length >= 1 || log.length >= 1)

  // Onboarding hand-off: first interaction = guided reset (flag set when Welcome completes)
  useEffect(() => {
    void takeMindOnboardPending().then((v) => { if (v) navigateMain('MindFlow', { entry: 'onboarding' }) })
  }, [navigateMain])

  useEffect(() => {
    dispatch(releaseDeferredFirstCompletion())
  }, [dispatch])

  const openMovement = useCallback((id: 'walk' | 'breathe' | 'desk') => {
    openModality(id === 'walk' ? 'walk' : id === 'breathe' ? 'breathe' : 'yoga_videos')
  }, [openModality])

  void navigation
  return (
    <View style={styles.root} testID="home-v2">
      <HomeConceptShell
        backgroundColor="transparent"
        contentStyle={{ paddingTop: insets.top + 8, paddingBottom: tabBarFloatingBottomInset(insets, 6) }}
        scrollY={scrollY}
      >
        <StudioHeader
          dayPhase={qaNow() ? phaseAt(now) : dayPhase}
          displayName={displayName}
          currentStreak={currentStreak}
          completedSessions={completedSessions}
          daysThisWeek={daysThisWeek}
          compact={compact}
          line={TIME_LINE[pick.block]}
          onBuds={isPro ? undefined : () => navigateMain('KitJoin')}
        />

        <HomeResetHero track={pick.hero} picked={reason.picked} because={reason.because} compact={compact || windowWidth < 380}
          onBegin={() => navigateMain('MomentHome', { trackId: pick.hero.id })} />

        <HomeMindCard compact={compact} onPress={() => navigateMain('MindFlow', { entry: 'home' })} />

        {proofs.length ? (
          <View style={styles.proofRow} testID="home-proof">
            {proofs.map((p) => <View key={p.id} style={styles.proof}><Text style={styles.proofT}>{p.text}</Text></View>)}
          </View>
        ) : null}

        {showProgram ? (
          <HomeProgramCard p={program} st={pst} onPress={() => navigateMain('Program', { programId: program.id })} />
        ) : null}

        <HomeMovementRow onOpen={openMovement} />

        <BillingSyncErrorStrip />
        {showPlansLine ? <MembershipGuestStrip /> : null}
        {showMobileNudge && !previewSoftGates && !phoneTrust.isTrustedOnThisInstall ? <MobileVerifyNudgeStrip /> : null}
      </HomeConceptShell>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: HomeStudioTheme.canvas },
  proofRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginHorizontal: 20, marginTop: -2, marginBottom: 14 },
  proof: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: 'rgba(46,94,78,.08)', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(46,94,78,.18)' },
  proofT: { color: '#2E5E4E', fontFamily: 'Inter_500Medium', fontSize: 12.5 },
})
