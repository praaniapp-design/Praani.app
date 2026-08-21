import React from 'react'
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import type { StackNavigationProp } from '@react-navigation/stack'
import type { RouteProp } from '@react-navigation/native'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import { Icon } from '../components/ui/Icon'
import type { IconName } from '../components/ui/Icon'
import { DisplayFonts, HomeFonts } from '../constants/HomeTypography'
import { HomeStudioTheme, PraaniTheme } from '../constants/HomeStudioTheme'
import { CBT_JOURNEYS } from '../data/cbtJourneys'
import type { CbtJourney } from '../data/cbtJourneys'
import type { MainStackParamList } from '../types'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'CbtJourneyHub'>
  route: RouteProp<MainStackParamList, 'CbtJourneyHub'>
}

function domainIcon(domain: CbtJourney['domain']): IconName {
  switch (domain) {
    case 'work':
      return 'help-circle-outline'
    case 'worry':
      return 'bulb-outline'
    case 'avoid':
      return 'checkmark-done-outline'
    case 'self':
      return 'compass'
    default:
      return 'bulb-outline'
  }
}

function domainLabel(domain: CbtJourney['domain']): string {
  switch (domain) {
    case 'work':
      return 'Work'
    case 'worry':
      return 'Worry'
    case 'avoid':
      return 'Avoiding'
    case 'self':
      return 'Self-talk'
    default:
      return 'Mind'
  }
}

/**
 * Hub: pick a prebuilt situation journey (forced-choice CBT trees).
 */
export function CbtJourneyHubScreen({ navigation }: Props): React.ReactElement {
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
        </View>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <Text style={styles.eyebrow}>CLEAR YOUR HEAD</Text>
          <Text style={styles.title}>What’s going on?</Text>
          <Text style={styles.lead}>
            Answer a few short questions. You’ll get clear next-step cards — not a lecture, not a
            blank journal.
          </Text>

          <View style={styles.list}>
            {CBT_JOURNEYS.map((journey) => (
              <TouchableOpacity
                key={journey.id}
                style={styles.card}
                onPress={() => navigation.navigate('CbtJourneyPlay', { journeyId: journey.id })}
                accessibilityRole="button"
                accessibilityLabel={`${journey.title}. ${journey.subtitle}`}
              >
                <View style={styles.cardIcon}>
                  <Icon name={domainIcon(journey.domain)} size={22} color={HomeStudioTheme.leaf} />
                </View>
                <View style={styles.cardBody}>
                  <Text style={styles.cardDomain}>{domainLabel(journey.domain)}</Text>
                  <Text style={styles.cardTitle}>{journey.title}</Text>
                  <Text style={styles.cardSub}>{journey.subtitle}</Text>
                </View>
                <Icon name="chevron-forward" size={18} color={HomeStudioTheme.textSecondary} />
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.footnote}>
            Based on established CBT and skills frameworks. This is a self-help guide — not medical
            advice or therapy.
          </Text>
        </ScrollView>
      </SafeAreaView>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: PraaniTheme.canvas },
  safe: { flex: 1 },
  topBar: { paddingHorizontal: 12, paddingTop: 4 },
  scroll: { paddingHorizontal: 20, paddingBottom: 40 },
  eyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.4,
    color: HomeStudioTheme.leaf,
    marginTop: 8,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 30,
    color: PraaniTheme.ink,
    letterSpacing: -0.6,
    marginTop: 8,
    lineHeight: 36,
  },
  lead: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: HomeStudioTheme.textSecondary,
    lineHeight: 22,
    marginTop: 10,
    marginBottom: 22,
  },
  list: { gap: 12 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: HomeStudioTheme.glassBorder,
    padding: 16,
  },
  cardIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: HomeStudioTheme.accentWash,
  },
  cardBody: { flex: 1 },
  cardDomain: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    color: HomeStudioTheme.leaf,
    letterSpacing: 0.4,
    marginBottom: 2,
  },
  cardTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 17,
    color: PraaniTheme.ink,
    letterSpacing: -0.2,
  },
  cardSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HomeStudioTheme.textSecondary,
    marginTop: 4,
    lineHeight: 18,
  },
  footnote: {
    marginTop: 28,
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: HomeStudioTheme.textSecondary,
    lineHeight: 18,
  },
})

export default CbtJourneyHubScreen
