import { StackNavigationProp } from '@react-navigation/stack'
import React from 'react'
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { HomeAmbientBackground } from '../../../components/home/HomeAmbientBackground'
import { HomeConceptBackHeader } from '../../../components/home/concepts/HomeConceptBackHeader'
import { HomeConceptModalityTile } from '../../../components/home/concepts/HomeConceptModalityTile'
import { HomeConceptQuickStrip } from '../../../components/home/concepts/HomeConceptQuickStrip'
import { HomeConceptShell } from '../../../components/home/concepts/HomeConceptShell'
import { HOME_MODALITIES } from '../../../components/home/concepts/homeConceptData'
import AppTheme from '../../../constants/AppTheme'
import { DisplayFonts, HomeFonts } from '../../../constants/HomeTypography'
import { useHomeConceptNav } from '../../../hooks/useHomeConceptNav'
import { useHomeConceptState } from '../../../hooks/useHomeConceptState'
import type { HomeParamList } from '../../../types'
import { Icon } from '../../../components/ui/Icon'

type Props = {
  navigation: StackNavigationProp<HomeParamList, 'HomeScreen' | 'HomeConceptEditorial'>
  isMainTab?: boolean
}

export default function HomeConceptEditorial({
  navigation: _navigation,
  isMainTab = false,
}: Props): React.ReactElement {
  const insets = useSafeAreaInsets()
  const { openModality, openCheckIn, startPrescription, goBack } = useHomeConceptNav()
  const { greeting, dayPhase, todayCheckin, prescription } = useHomeConceptState()

  const meditate = HOME_MODALITIES.find((m) => m.id === 'meditate')!
  const yoga = HOME_MODALITIES.find((m) => m.id === 'yoga')!
  const breathe = HOME_MODALITIES.find((m) => m.id === 'breathe')!

  return (
    <View style={styles.root}>
      <HomeAmbientBackground phase={dayPhase} />
      <HomeConceptShell
        backgroundColor="transparent"
        header={
          isMainTab ? undefined : <HomeConceptBackHeader onBack={goBack} label="Back to compare" />
        }
        contentStyle={isMainTab ? { paddingTop: insets.top + 8 } : undefined}
      >
        <Text style={styles.greeting}>{greeting}</Text>

        {!todayCheckin ? (
          <TouchableOpacity style={styles.checkinChip} onPress={openCheckIn} activeOpacity={0.9}>
            <Icon name="pulse-outline" size={18} color={AppTheme.colors.brand.primary} />
            <Text style={styles.checkinText}>How are you today? · 60 sec check-in</Text>
            <Icon name="chevron-forward" size={18} color={AppTheme.hub.textMuted} />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.recStrip}
            onPress={() => startPrescription(prescription.recommendation)}
            activeOpacity={0.9}
          >
            <Text style={styles.recEyebrow}>FOR YOUR DAY</Text>
            <Text style={styles.recTitle}>{prescription.title}</Text>
            <Text style={styles.recSub}>{prescription.benefit}</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.hero}
          onPress={() => openModality('meditate')}
          activeOpacity={0.94}
        >
          <Image source={meditate.image} style={styles.heroImage} resizeMode="cover" />
          <View style={styles.heroOverlay} />
          <View style={styles.heroBody}>
            <Text style={styles.heroEyebrow}>MEDITATION STUDIO</Text>
            <Text style={styles.heroTitle}>Listen</Text>
            <Text style={styles.heroSub}>{meditate.subtitle}</Text>
          </View>
        </TouchableOpacity>

        <View style={styles.grid}>
          <View style={styles.gridLeft}>
            <HomeConceptModalityTile
              modality={yoga}
              variant="editorial-tall"
              delay={80}
              onPress={() => openModality('yoga')}
            />
          </View>
          <View style={styles.gridRight}>
            <HomeConceptModalityTile
              modality={breathe}
              variant="editorial-short"
              delay={140}
              onPress={() => openModality('breathe')}
            />
          </View>
        </View>

        <Text style={styles.sectionLabel}>START NOW</Text>
        <HomeConceptQuickStrip phase={dayPhase} />
      </HomeConceptShell>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: AppTheme.hub.appBackground },
  greeting: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: AppTheme.hub.textSecondary,
    marginBottom: 14,
  },
  checkinChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: AppTheme.hub.surface,
    borderRadius: 14,
    padding: 14,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: AppTheme.hub.borderLight,
    ...AppTheme.shadows.card,
  },
  checkinText: {
    flex: 1,
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: AppTheme.hub.text,
  },
  recStrip: {
    backgroundColor: '#1C1917',
    borderRadius: 16,
    padding: 16,
    marginBottom: 18,
  },
  recEyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.4,
    color: AppTheme.dark.accentTeal,
    marginBottom: 6,
  },
  recTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 18,
    color: '#FFFFFF',
  },
  recSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 4,
  },
  hero: {
    height: 200,
    borderRadius: 22,
    overflow: 'hidden',
    marginBottom: 14,
    ...AppTheme.shadows.card,
  },
  heroImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(91, 79, 207, 0.35)',
  },
  heroBody: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 20,
  },
  heroEyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.4,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 6,
  },
  heroTitle: {
    fontFamily: DisplayFonts.bold,
    fontSize: 36,
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  heroSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 4,
  },
  grid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
    minHeight: 240,
  },
  gridLeft: { flex: 1.1 },
  gridRight: { flex: 0.9 },
  sectionLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.4,
    color: AppTheme.hub.textMuted,
    marginBottom: 12,
  },
})
