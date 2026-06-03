import { LinearGradient } from 'expo-linear-gradient'
import { StackNavigationProp } from '@react-navigation/stack'
import * as Haptics from 'expo-haptics'
import React from 'react'
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { BlurView } from 'expo-blur'
import { HomeConceptBackHeader } from '../../../components/home/concepts/HomeConceptBackHeader'
import { HomeConceptModalityTile } from '../../../components/home/concepts/HomeConceptModalityTile'
import { HOME_MODALITIES } from '../../../components/home/concepts/homeConceptData'
import { DisplayFonts, HomeFonts } from '../../../constants/HomeTypography'
import AppTheme from '../../../constants/AppTheme'
import { useHomeConceptNav } from '../../../hooks/useHomeConceptNav'
import { useHomeConceptState } from '../../../hooks/useHomeConceptState'
import type { HomeParamList } from '../../../types'
import { DAY_PHASE_LABEL } from '../../../utils/homeTheme'

type Props = {
  navigation: StackNavigationProp<HomeParamList, 'HomeConceptStudio'>
}

export default function HomeConceptStudio({ navigation }: Props): React.ReactElement {
  const { openModality, startPrescription, goBack } = useHomeConceptNav()
  const { dayPhase, prescription, daysThisWeek } = useHomeConceptState()

  const phaseLabel = DAY_PHASE_LABEL[dayPhase].replace('Good ', '')

  const onStart = () => {
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    startPrescription(prescription.recommendation)
  }

  const footer = (
    <View style={styles.footerWrap}>
      {Platform.OS === 'ios' || Platform.OS === 'android' ? (
        <BlurView intensity={72} tint="dark" style={styles.footerBlur}>
          <FooterInner
            title={prescription.title}
            duration={prescription.durationLabel}
            onStart={onStart}
          />
        </BlurView>
      ) : (
        <View style={[styles.footerBlur, styles.footerWeb]}>
          <FooterInner
            title={prescription.title}
            duration={prescription.durationLabel}
            onStart={onStart}
          />
        </View>
      )}
    </View>
  )

  return (
    <View style={styles.root}>
      <LinearGradient colors={['#0A0E1A', '#121826', '#1C1917']} style={StyleSheet.absoluteFill} />
      <HomeConceptBackHeader onBack={goBack} dark />
      <View style={styles.scrollContent}>
        <Text style={styles.serif}>Your studio</Text>
        <Text style={styles.phase}>{phaseLabel} reset</Text>
        <Text style={styles.streakLine}>{daysThisWeek} of 7 days this week</Text>
        <View style={styles.cards}>
          {HOME_MODALITIES.map((mod, i) => (
            <HomeConceptModalityTile
              key={mod.id}
              modality={mod}
              variant="portrait"
              delay={i * 80}
              dark
              onPress={() => openModality(mod.id)}
            />
          ))}
        </View>
      </View>
      {footer}
    </View>
  )
}

function FooterInner({
  title,
  duration,
  onStart,
}: {
  title: string
  duration: string
  onStart: () => void
}) {
  return (
    <View style={styles.footerInner}>
      <View style={styles.footerText}>
        <Text style={styles.footerEyebrow}>RECOMMENDED</Text>
        <Text style={styles.footerTitle} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.footerDuration}>{duration}</Text>
      </View>
      <TouchableOpacity style={styles.footerBtn} onPress={onStart} activeOpacity={0.9}>
        <Text style={styles.footerBtnText}>Start</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scrollContent: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 120,
  },
  serif: {
    fontFamily: DisplayFonts.bold,
    fontSize: 40,
    color: '#FFFFFF',
    letterSpacing: -0.5,
    marginTop: 8,
  },
  phase: {
    fontFamily: HomeFonts.medium,
    fontSize: 16,
    color: AppTheme.dark.textSecondary,
    marginTop: 4,
    marginBottom: 8,
  },
  streakLine: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: AppTheme.dark.accentTeal,
    marginBottom: 24,
  },
  cards: { gap: 0 },
  footerWrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 24,
  },
  footerBlur: {
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  footerWeb: {
    backgroundColor: 'rgba(28, 25, 23, 0.92)',
  },
  footerInner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  footerText: { flex: 1 },
  footerEyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.2,
    color: AppTheme.dark.accentTeal,
    marginBottom: 4,
  },
  footerTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 17,
    color: '#FFFFFF',
  },
  footerDuration: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: AppTheme.dark.textMuted,
    marginTop: 2,
  },
  footerBtn: {
    backgroundColor: AppTheme.dark.accentTeal,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 999,
  },
  footerBtnText: {
    fontFamily: HomeFonts.bold,
    fontSize: 15,
    color: '#0A0E1A',
  },
})
