import React, { useCallback, useMemo, useState } from 'react'
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { StackNavigationProp } from '@react-navigation/stack'
import type { RouteProp } from '@react-navigation/native'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import { HomeLeafButton } from '../components/home/studio/HomeLeafButton'
import { Icon } from '../components/ui/Icon'
import { DisplayFonts, HomeFonts } from '../constants/HomeTypography'
import { HomeStudioTheme, PraaniTheme } from '../constants/HomeStudioTheme'
import { webMaxWidth } from '../constants/responsive'
import { getSituation } from '../data/mindGuide/situations'
import { SAFETY_SCREENS } from '../data/mindGuide/safety'
import type { AxisState, GuideCard, GuideResult, SafetyKind } from '../data/mindGuide/types'
import {
  applyAnswer,
  initialAxis,
  questionsForSituation,
  resolveGuide,
  totalMinutes,
} from '../utils/mindGuideEngine'
import type { MainStackParamList } from '../types'
import { navigateToMain, goBackOrHome } from '../utils/navigateToMain'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'MindGuideSession'>
  route: RouteProp<MainStackParamList, 'MindGuideSession'>
}

/**
 * Player. One question fills the screen, then a single dominant answer.
 * Secondary cards stay collapsed so the primary move is unmistakable.
 */
export function MindGuideSessionScreen({ navigation, route }: Props): React.ReactElement {
  const situation = useMemo(
    () => getSituation(route.params?.situationId ?? ''),
    [route.params?.situationId]
  )
  const questions = useMemo(() => (situation ? questionsForSituation(situation) : []), [situation])

  const [index, setIndex] = useState(0)
  const [axis, setAxis] = useState<AxisState>(initialAxis)
  const [result, setResult] = useState<GuideResult | null>(null)
  const [safety, setSafety] = useState<SafetyKind | null>(null)

  const finish = useCallback(
    (finalAxis: AxisState) => {
      if (!situation) {
        return
      }
      setResult(resolveGuide(situation.id, finalAxis))
    },
    [situation]
  )

  if (!situation) {
    return (
      <SafeAreaView style={styles.safe}>
        <HeaderBackButton onPress={() => goBackOrHome(navigation)} color={PraaniTheme.ink} />
        <Text style={styles.missing}>That guide is no longer available.</Text>
      </SafeAreaView>
    )
  }

  const onBack = () => {
    if (result || safety) {
      setResult(null)
      setSafety(null)
      setIndex(Math.max(0, questions.length - 1))
      return
    }
    if (index > 0) {
      setIndex((i) => i - 1)
      return
    }
    goBackOrHome(navigation)
  }

  const onPick = (set: Partial<AxisState>, safetyKind?: SafetyKind) => {
    if (safetyKind) {
      setSafety(safetyKind)
      return
    }
    const nextAxis = applyAnswer(axis, set)
    setAxis(nextAxis)
    if (index + 1 < questions.length) {
      setIndex((i) => i + 1)
      return
    }
    finish(nextAxis)
  }

  const restart = () => {
    setResult(null)
    setSafety(null)
    setAxis(initialAxis())
    setIndex(0)
  }

  const question = questions[index]

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.topBar}>
          <HeaderBackButton onPress={onBack} color={PraaniTheme.ink} />
          {!result && !safety ? (
            <Text style={styles.progressLabel}>
              {index + 1} of {questions.length}
            </Text>
          ) : (
            <View style={styles.topSpacer} />
          )}
          <View style={styles.topSpacer} />
        </View>

        <ScrollView
          contentContainerStyle={[styles.scroll, webMaxWidth()]}
          showsVerticalScrollIndicator={false}
        >
          {safety ? <SafetyView kind={safety} /> : null}

          {!safety && !result && question ? (
            <>
              <Text style={styles.situationEyebrow}>{situation.title}</Text>
              <Text style={styles.prompt}>{question.prompt}</Text>
              <View style={styles.options}>
                {question.options.map((opt) => (
                  <Pressable
                    key={opt.id}
                    style={({ pressed }) => [styles.option, pressed && styles.optionPressed]}
                    onPress={() => onPick(opt.set, opt.safety)}
                    accessibilityRole="button"
                    accessibilityLabel={opt.label}
                  >
                    <Text style={styles.optionText}>{opt.label}</Text>
                  </Pressable>
                ))}
              </View>
            </>
          ) : null}

          {!safety && result ? (
            <ResultView
              situationTitle={situation.title}
              result={result}
              onDone={() => navigateToMain(navigation)}
              onRestart={restart}
            />
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </View>
  )
}

function ResultView({
  situationTitle,
  result,
  onDone,
  onRestart,
}: {
  situationTitle: string
  result: GuideResult
  onDone: () => void
  onRestart: () => void
}): React.ReactElement {
  const [openSay, setOpenSay] = useState(false)
  const [openLater, setOpenLater] = useState(false)
  const minutes = totalMinutes(result)

  return (
    <>
      <Text style={styles.situationEyebrow}>{situationTitle}</Text>
      <Text style={styles.resultKicker}>Your next step</Text>
      {minutes ? <Text style={styles.resultTime}>About {minutes} minutes</Text> : null}

      <View style={styles.hero}>
        <Text style={styles.heroTitle}>{result.now.title}</Text>
        <Text style={styles.heroAction}>{result.now.action}</Text>
        {result.now.steps?.length ? (
          <View style={styles.steps}>
            {result.now.steps.map((s, i) => (
              <View key={s} style={styles.stepRow}>
                <View style={styles.stepNum}>
                  <Text style={styles.stepNumText}>{i + 1}</Text>
                </View>
                <Text style={styles.stepText}>{s}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>

      {result.say ? (
        <Accordion
          label="If you need words"
          open={openSay}
          onToggle={() => setOpenSay((v) => !v)}
          card={result.say}
        />
      ) : null}

      {result.later ? (
        <Accordion
          label="Later today"
          open={openLater}
          onToggle={() => setOpenLater((v) => !v)}
          card={result.later}
        />
      ) : null}

      <View style={styles.doneBlock}>
        <HomeLeafButton label="Done" onPress={onDone} accessibilityLabel="Done" fullWidth />
        <Pressable style={styles.again} onPress={onRestart} accessibilityRole="button">
          <Text style={styles.againText}>Start over</Text>
        </Pressable>
      </View>
    </>
  )
}

function Accordion({
  label,
  open,
  onToggle,
  card,
}: {
  label: string
  open: boolean
  onToggle: () => void
  card: GuideCard
}): React.ReactElement {
  return (
    <View style={styles.acc}>
      <Pressable
        style={styles.accHead}
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ expanded: open }}
        aria-expanded={open}
      >
        <View style={styles.accHeadText}>
          <Text style={styles.accLabel}>{label}</Text>
          <Text style={styles.accTitle}>{card.title}</Text>
        </View>
        <Icon name={open ? 'chevron-up' : 'chevron-down'} size={18} color={PraaniTheme.sub} />
      </Pressable>
      {open ? (
        <View style={styles.accBody}>
          <Text style={styles.accAction}>{card.action}</Text>
          {card.script?.map((line) => (
            <View key={line} style={styles.quote}>
              <Text style={styles.quoteText}>{line}</Text>
            </View>
          ))}
          {card.steps?.map((s) => (
            <Text key={s} style={styles.accStep}>
              • {s}
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  )
}

function SafetyView({ kind }: { kind: SafetyKind }): React.ReactElement {
  const screen = SAFETY_SCREENS[kind]
  return (
    <View>
      <Text style={styles.prompt}>{screen.title}</Text>
      <Text style={styles.safetyBody}>{screen.body}</Text>
      <View style={styles.resourceList}>
        {screen.resources.map((r) => (
          <Pressable
            key={r.name}
            style={styles.resource}
            onPress={() => r.phone && Linking.openURL(`tel:${r.phone}`)}
            accessibilityRole="button"
            accessibilityLabel={`${r.name}. ${r.detail}`}
            disabled={!r.phone}
          >
            <View style={styles.resourceBody}>
              <Text style={styles.resourceName}>{r.name}</Text>
              <Text style={styles.resourceDetail}>{r.detail}</Text>
            </View>
            {r.phone ? <Text style={styles.resourcePhone}>{r.phone}</Text> : null}
          </Pressable>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: PraaniTheme.canvas },
  safe: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingTop: 4,
    paddingBottom: 8,
  },
  topSpacer: { width: 44 },
  progressLabel: {
    flex: 1,
    textAlign: 'center',
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: PraaniTheme.muted,
    letterSpacing: 0.3,
  },
  situationEyebrow: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: HomeStudioTheme.leaf,
    letterSpacing: 0.2,
    marginTop: 8,
    marginBottom: 8,
  },
  scroll: { paddingHorizontal: 20, paddingBottom: 40 },
  prompt: {
    fontFamily: DisplayFonts.bold,
    fontSize: 27,
    color: PraaniTheme.ink,
    letterSpacing: -0.5,
    lineHeight: 34,
    marginTop: 20,
    marginBottom: 24,
  },
  options: { gap: 10 },
  option: {
    backgroundColor: PraaniTheme.card,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: HomeStudioTheme.accentLine,
    paddingVertical: 18,
    paddingHorizontal: 18,
  },
  optionPressed: { backgroundColor: HomeStudioTheme.accentWash },
  optionText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 16,
    color: PraaniTheme.ink,
  },

  resultKicker: {
    fontFamily: DisplayFonts.bold,
    fontSize: 28,
    color: PraaniTheme.ink,
    letterSpacing: -0.5,
    lineHeight: 34,
    marginBottom: 6,
  },
  resultTime: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.muted,
    marginBottom: 18,
  },
  hero: {
    backgroundColor: PraaniTheme.card,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: HomeStudioTheme.accentLine,
    padding: 20,
  },
  heroTitle: {
    fontFamily: DisplayFonts.bold,
    fontSize: 26,
    color: PraaniTheme.ink,
    letterSpacing: -0.4,
    lineHeight: 32,
  },
  heroAction: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: PraaniTheme.sub,
    lineHeight: 22,
    marginTop: 8,
  },
  steps: { marginTop: 18, gap: 12 },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  stepNum: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: HomeStudioTheme.accentWash,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumText: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    color: HomeStudioTheme.leaf,
  },
  stepText: {
    flex: 1,
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: PraaniTheme.ink,
    lineHeight: 22,
  },

  acc: {
    marginTop: 12,
    backgroundColor: PraaniTheme.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: HomeStudioTheme.glassBorder,
    overflow: 'hidden',
  },
  accHead: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  accHeadText: { flex: 1 },
  accLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.1,
    color: PraaniTheme.muted,
    marginBottom: 3,
  },
  accTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 16,
    color: PraaniTheme.ink,
  },
  accBody: { paddingHorizontal: 16, paddingBottom: 16, gap: 10 },
  accAction: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.sub,
    lineHeight: 20,
  },
  quote: {
    backgroundColor: HomeStudioTheme.accentWash,
    borderRadius: 12,
    padding: 13,
  },
  quoteText: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: PraaniTheme.ink,
    lineHeight: 22,
  },
  accStep: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.ink,
    lineHeight: 21,
  },

  safetyBody: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: PraaniTheme.sub,
    lineHeight: 23,
    marginBottom: 20,
  },
  resourceList: { gap: 10 },
  resource: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: PraaniTheme.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: HomeStudioTheme.glassBorder,
    padding: 16,
    gap: 12,
  },
  resourceBody: { flex: 1 },
  resourceName: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 16,
    color: PraaniTheme.ink,
  },
  resourceDetail: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.sub,
    marginTop: 2,
  },
  resourcePhone: {
    fontFamily: HomeFonts.bold,
    fontSize: 15,
    color: HomeStudioTheme.leaf,
  },

  doneBlock: { marginTop: 26, gap: 4 },
  again: { alignItems: 'center', paddingVertical: 14 },
  againText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: PraaniTheme.sub,
  },
  missing: {
    fontFamily: HomeFonts.medium,
    fontSize: 16,
    color: PraaniTheme.sub,
    padding: 20,
  },
})

export default MindGuideSessionScreen
