import { LinearGradient } from 'expo-linear-gradient'
import { StackNavigationProp } from '@react-navigation/stack'
import React from 'react'
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { HomeConceptBackHeader } from '../../../components/home/concepts/HomeConceptBackHeader'
import { HomeConceptModalityTile } from '../../../components/home/concepts/HomeConceptModalityTile'
import { HomeConceptQuickStrip } from '../../../components/home/concepts/HomeConceptQuickStrip'
import { HomeConceptShell } from '../../../components/home/concepts/HomeConceptShell'
import { HOME_MODALITIES } from '../../../components/home/concepts/homeConceptData'
import { HomeEveningBackdrop } from '../../../components/home/HomeEveningBackdrop'
import { HomeEveningHeader } from '../../../components/home/HomeEveningHeader'
import { HomeMoodPills } from '../../../components/home/HomeMoodPills'
import { HomePrescriptionHero } from '../../../components/home/HomePrescriptionHero'
import { DisplayFonts, HomeFonts } from '../../../constants/HomeTypography'
import { useEntitlements } from '../../../hooks/useEntitlements'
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
  const { displayName } = useEntitlements()
  const { openModality, openCheckIn, startPrescription, goBack } = useHomeConceptNav()
  const { dayPhase, prescription, ringProgress, currentStreak, todayCheckin } =
    useHomeConceptState()

  const meditate = HOME_MODALITIES.find((m) => m.id === 'meditate')!
  const yoga = HOME_MODALITIES.find((m) => m.id === 'yoga')!
  const breathe = HOME_MODALITIES.find((m) => m.id === 'breathe')!

  return (
    <View style={styles.root}>
      <HomeEveningBackdrop />
      <HomeConceptShell
        backgroundColor="transparent"
        header={
          isMainTab ? undefined : (
            <HomeConceptBackHeader onBack={goBack} label="Back to compare" dark />
          )
        }
        contentStyle={isMainTab ? { paddingTop: insets.top + 8 } : undefined}
      >
        <HomeEveningHeader
          dayPhase={dayPhase}
          displayName={displayName}
          currentStreak={currentStreak}
        />

        <HomeMoodPills todayCheckin={todayCheckin} onFullCheckIn={openCheckIn} />

        <HomePrescriptionHero
          dayPhase={dayPhase}
          prescription={prescription}
          ringProgress={ringProgress}
          onPlay={startPrescription}
        />

        <TouchableOpacity
          style={styles.studio}
          onPress={() => openModality('meditate')}
          activeOpacity={0.94}
        >
          <Image source={meditate.image} style={styles.studioImage} resizeMode="cover" />
          <LinearGradient
            colors={['rgba(0,0,0,0.05)', 'rgba(0,0,0,0.7)']}
            locations={[0.2, 0.85]}
            style={styles.studioOverlay}
          />
          <View style={styles.studioContent}>
            <View style={styles.studioLeft}>
              <Text style={styles.studioEyebrow}>MEDITATION STUDIO</Text>
              <Text style={styles.studioTitle}>Listen</Text>
              <Text style={styles.studioSub}>{meditate.subtitle}</Text>
            </View>
            <View style={styles.studioPlay}>
              <Icon name="play" size={22} color="#FFFFFF" />
            </View>
          </View>
        </TouchableOpacity>

        <View style={styles.grid}>
          <View style={styles.gridLeft}>
            <HomeConceptModalityTile
              modality={yoga}
              variant="editorial-tall"
              delay={80}
              dark
              onPress={() => openModality('yoga')}
            />
          </View>
          <View style={styles.gridRight}>
            <HomeConceptModalityTile
              modality={breathe}
              variant="editorial-short"
              delay={140}
              dark
              onPress={() => openModality('breathe')}
            />
          </View>
        </View>

        <Text style={styles.sectionLabel}>START NOW</Text>
        <HomeConceptQuickStrip phase={dayPhase} theme="dark" />
      </HomeConceptShell>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0A0B14' },
  studio: {
    height: 200,
    borderRadius: 28,
    overflow: 'hidden',
    marginBottom: 16,
  },
  studioImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  studioOverlay: { ...StyleSheet.absoluteFillObject },
  studioContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    padding: 22,
    zIndex: 1,
  },
  studioLeft: { flex: 1 },
  studioEyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.3,
    color: 'rgba(255,255,255,0.72)',
    marginBottom: 8,
  },
  studioTitle: {
    fontFamily: DisplayFonts.regular,
    fontSize: 36,
    color: '#FFFFFF',
    letterSpacing: -0.5,
    lineHeight: 38,
  },
  studioSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: '#D1D5DB',
    marginTop: 8,
  },
  studioPlay: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
    minHeight: 240,
  },
  gridLeft: { flex: 1 },
  gridRight: { flex: 1 },
  sectionLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 12,
    letterSpacing: 1.4,
    color: '#8A8FA3',
    marginBottom: 12,
  },
})
