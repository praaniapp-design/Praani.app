import React, { useMemo, useState } from 'react'
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import type { StackNavigationProp } from '@react-navigation/stack'
import type { RouteProp } from '@react-navigation/native'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import { HomeLeafButton } from '../components/home/studio/HomeLeafButton'
import { DisplayFonts, HomeFonts } from '../constants/HomeTypography'
import { HomeStudioTheme, PraaniTheme } from '../constants/HomeStudioTheme'
import { getCbtJourney, getCbtNode, resolveCbtNext } from '../data/cbtJourneys'
import type { CbtCardKind, CbtSolutionCard } from '../data/cbtJourneys'
import type { MainStackParamList } from '../types'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'CbtJourneyPlay'>
  route: RouteProp<MainStackParamList, 'CbtJourneyPlay'>
}

function kindLabel(kind: CbtCardKind): string {
  switch (kind) {
    case 'plan':
      return 'Plan'
    case 'script':
      return 'What to say'
    case 'reframe':
      return 'Fairer thought'
    case 'boundary':
      return 'Boundary'
    case 'park':
      return 'Pause'
    case 'facts':
      return 'Facts'
    default:
      return 'Card'
  }
}

function SolutionCardView({ card }: { card: CbtSolutionCard }): React.ReactElement {
  return (
    <View style={styles.solution}>
      <Text style={styles.solutionKind}>{kindLabel(card.kind)}</Text>
      <Text style={styles.solutionTitle}>{card.title}</Text>
      <Text style={styles.solutionLead}>{card.lead}</Text>
      {card.bullets.map((b) => (
        <View key={b} style={styles.bulletRow}>
          <View style={styles.bulletDot} />
          <Text style={styles.bulletText}>{b}</Text>
        </View>
      ))}
    </View>
  )
}

/**
 * Forced-choice CBT journey player → prewritten solution cards.
 */
export function CbtJourneyPlayScreen({ navigation, route }: Props): React.ReactElement {
  const journey = useMemo(() => getCbtJourney(route.params.journeyId), [route.params.journeyId])
  const [nodeId, setNodeId] = useState(journey?.startNodeId ?? '')
  const [cards, setCards] = useState<CbtSolutionCard[] | null>(null)
  const [step, setStep] = useState(1)

  if (!journey) {
    return (
      <SafeAreaView style={styles.safe}>
        <HeaderBackButton onPress={() => navigation.goBack()} color={PraaniTheme.ink} />
        <Text style={styles.missing}>This guide wasn’t found.</Text>
      </SafeAreaView>
    )
  }

  const node = getCbtNode(journey, nodeId)

  const onPick = (next: string) => {
    const resolved = resolveCbtNext(journey, next)
    if (!resolved) return
    if (resolved.type === 'cards') {
      setCards(resolved.cards)
      return
    }
    setNodeId(resolved.node.id)
    setStep((s) => s + 1)
  }

  const restart = () => {
    setCards(null)
    setNodeId(journey.startNodeId)
    setStep(1)
  }

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[PraaniTheme.canvas, '#F6F1EA', PraaniTheme.canvas]}
        locations={[0, 0.4, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.topBar}>
          <HeaderBackButton onPress={() => navigation.goBack()} color={PraaniTheme.ink} />
          <Text style={styles.topTitle} numberOfLines={1}>
            {journey.title}
          </Text>
          <View style={styles.topSpacer} />
        </View>

        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {cards == null && node ? (
            <>
              <Text style={styles.stepLabel}>Question {step}</Text>
              <Text style={styles.prompt}>{node.prompt}</Text>
              {node.hint ? <Text style={styles.hint}>{node.hint}</Text> : null}

              <View style={styles.options}>
                {node.options.map((opt) => (
                  <TouchableOpacity
                    key={opt.id}
                    style={styles.option}
                    onPress={() => onPick(opt.next)}
                    accessibilityRole="button"
                    accessibilityLabel={opt.label}
                  >
                    <Text style={styles.optionText}>{opt.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          ) : null}

          {cards != null ? (
            <>
              <Text style={styles.stepLabel}>Your cards</Text>
              <Text style={styles.prompt}>Here’s a clear next move</Text>
              <Text style={styles.hint}>
                Read once. Pick one action from the cards. That’s enough.
              </Text>

              <View style={styles.cardStack}>
                {cards.map((c) => (
                  <SolutionCardView key={c.id} card={c} />
                ))}
              </View>

              <View style={styles.doneBlock}>
                <HomeLeafButton
                  label="Done"
                  onPress={() => {
                    const nav = navigation as unknown as { navigate: (name: string) => void }
                    nav.navigate('Main')
                  }}
                  accessibilityLabel="Done with this guide"
                  fullWidth
                />
                <TouchableOpacity style={styles.again} onPress={restart} accessibilityRole="button">
                  <Text style={styles.againText}>Answer again</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.again}
                  onPress={() => navigation.navigate('CbtJourneyHub')}
                  accessibilityRole="button"
                >
                  <Text style={styles.againText}>Pick another situation</Text>
                </TouchableOpacity>
              </View>
            </>
          ) : null}
        </ScrollView>
      </SafeAreaView>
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
  topTitle: {
    flex: 1,
    textAlign: 'center',
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: PraaniTheme.ink,
  },
  topSpacer: { width: 44 },
  scroll: { paddingHorizontal: 20, paddingBottom: 40 },
  stepLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.2,
    color: HomeStudioTheme.leaf,
    marginTop: 8,
  },
  prompt: {
    fontFamily: DisplayFonts.bold,
    fontSize: 26,
    color: PraaniTheme.ink,
    letterSpacing: -0.4,
    lineHeight: 32,
    marginTop: 10,
  },
  hint: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HomeStudioTheme.textSecondary,
    lineHeight: 20,
    marginTop: 8,
    marginBottom: 20,
  },
  options: { gap: 10 },
  option: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: HomeStudioTheme.accentLine,
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  optionText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 16,
    color: PraaniTheme.ink,
    lineHeight: 22,
  },
  cardStack: { gap: 14, marginTop: 4 },
  solution: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: HomeStudioTheme.glassBorder,
    padding: 18,
  },
  solutionKind: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.1,
    color: HomeStudioTheme.leaf,
    marginBottom: 6,
  },
  solutionTitle: {
    fontFamily: DisplayFonts.bold,
    fontSize: 22,
    color: PraaniTheme.ink,
    letterSpacing: -0.3,
  },
  solutionLead: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HomeStudioTheme.textSecondary,
    lineHeight: 20,
    marginTop: 6,
    marginBottom: 12,
  },
  bulletRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: HomeStudioTheme.leaf,
    marginTop: 7,
  },
  bulletText: {
    flex: 1,
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: PraaniTheme.ink,
    lineHeight: 22,
  },
  doneBlock: { marginTop: 24, gap: 4 },
  again: { alignItems: 'center', paddingVertical: 14 },
  againText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: HomeStudioTheme.textSecondary,
  },
  missing: {
    fontFamily: HomeFonts.medium,
    fontSize: 16,
    color: HomeStudioTheme.textSecondary,
    padding: 20,
  },
})

export default CbtJourneyPlayScreen
