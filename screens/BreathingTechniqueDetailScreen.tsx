import React, { useState } from 'react'
import { SCREEN_SCROLL_STYLE } from '../constants/screenScrollStyle'
import { webMaxWidth } from '../constants/responsive'
import { Image, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { RouteProp } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'
import { SafeAreaView } from 'react-native-safe-area-context'
import { BreatheDurationPicker } from '../components/breathing/BreatheDurationPicker'
import { BreathePhasePreview } from '../components/breathing/BreathePhasePreview'
import BreatheTheme from '../constants/BreatheTheme'
import { HomeStudioTheme } from '../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts } from '../constants/HomeTypography'
import {
  formatBreatheDuration,
  getTechniqueById,
  LEVEL_LABELS,
  techniqueToFavoritePayload,
} from '../data/breathingTechniques'
import { useBreatheFavorites } from '../hooks/useBreatheFavorites'
import { useContentAccess } from '../hooks/useContentAccess'
import type { MainStackParamList } from '../types'
import { HomeLeafButton } from '../components/home/studio/HomeLeafButton'
import { Icon } from '../components/ui/Icon'
import { goBackOrHome } from '../utils/navigateToMain'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'BreathingTechniqueDetail'>
  route: RouteProp<MainStackParamList, 'BreathingTechniqueDetail'>
}

export default function BreathingTechniqueDetailScreen({ navigation, route }: Props) {
  const technique = getTechniqueById(route.params?.techniqueId ?? '')
  const { tryBreathingTechnique, canStartBreathing } = useContentAccess()
  const { isFavorite, toggle } = useBreatheFavorites()
  const [durationSec, setDurationSec] = useState(technique?.defaultDurationSec ?? 120)

  if (!technique) {
    return (
      <SafeAreaView style={styles.safe}>
        <TouchableOpacity onPress={() => goBackOrHome(navigation)} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.error}>Technique not found</Text>
      </SafeAreaView>
    )
  }

  const locked = !canStartBreathing(technique.id)

  const handleStart = () => {
    if (!tryBreathingTechnique(technique.id)) {
      return
    }
    navigation.navigate('BreathingSession', {
      techniqueId: technique.id,
      durationSec,
    })
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right', 'bottom']}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => goBackOrHome(navigation)} style={styles.backBtn}>
          <Icon name="chevron-back" size={24} color={BreatheTheme.text} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => toggle(techniqueToFavoritePayload(technique))}
          style={styles.heartBtn}
          hitSlop={10}
        >
          <Icon
            name={isFavorite(technique.id) ? 'heart' : 'heart-outline'}
            size={24}
            color={isFavorite(technique.id) ? '#BE123C' : BreatheTheme.text}
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={SCREEN_SCROLL_STYLE}
        contentContainerStyle={[styles.scroll, webMaxWidth()]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroFrame}>
          <Image source={technique.image} style={styles.heroImage} resizeMode="cover" />
          {locked ? (
            <View style={styles.lockBadge}>
              <Icon name="lock-closed" size={14} color="#fff" />
              <Text style={styles.lockText}>Member</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.metaRow}>
          <View style={styles.levelPill}>
            <Text style={styles.levelText}>{LEVEL_LABELS[technique.level]}</Text>
          </View>
          <Text style={styles.timing}>{technique.timingLabel}</Text>
        </View>

        <BreathePhasePreview steps={technique.steps} stepLabels={technique.stepLabels} />

        <Text style={styles.title}>{technique.name}</Text>
        <Text style={styles.benefit}>{technique.benefit}</Text>
        <Text style={styles.useWhen}>{technique.useWhen}</Text>
        <Text style={styles.description}>{technique.description}</Text>

        {technique.safetyNote ? (
          <View style={styles.noteCard}>
            <Icon name="information-circle-outline" size={18} color={BreatheTheme.accent} />
            <Text style={styles.noteText}>{technique.safetyNote}</Text>
          </View>
        ) : null}

        {technique.proTip ? (
          <View style={[styles.noteCard, styles.proTipCard]}>
            <Icon name="bulb-outline" size={18} color={HomeStudioTheme.leaf} />
            <Text style={[styles.noteText, styles.proTipText]}>{technique.proTip}</Text>
          </View>
        ) : null}

        <Text style={styles.durationLabel}>Practice length</Text>
        <BreatheDurationPicker
          valueSec={durationSec}
          onChange={setDurationSec}
          lightTheme
          usualDurationSec={technique.defaultDurationSec}
        />
        <Text style={styles.durationHint}>
          Recommended: {formatBreatheDuration(technique.defaultDurationSec)} for this technique
        </Text>
      </ScrollView>

      <View style={styles.footer}>
        <HomeLeafButton
          label={locked ? 'See membership' : 'Start session'}
          onPress={handleStart}
          showPlay={!locked}
          fullWidth
        />
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BreatheTheme.appBackground },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: BreatheTheme.spacing.md,
    paddingVertical: 4,
  },
  backBtn: { padding: 8 },
  backText: { fontFamily: HomeFonts.semiBold, fontSize: 16, color: BreatheTheme.text },
  heartBtn: { padding: 8 },
  scroll: { paddingHorizontal: BreatheTheme.spacing.lg, paddingBottom: 24 },
  heroFrame: {
    aspectRatio: 16 / 10,
    maxHeight: 260,
    borderRadius: BreatheTheme.radius.lg,
    overflow: 'hidden',
    backgroundColor: BreatheTheme.surface,
    marginBottom: 16,
    ...BreatheTheme.shadows.card,
  },
  heroImage: { width: '100%', height: '100%' },
  lockBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(26, 43, 37, 0.74)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: BreatheTheme.radius.pill,
  },
  lockText: { color: '#fff', fontFamily: HomeFonts.bold, fontSize: 12 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  levelPill: {
    backgroundColor: BreatheTheme.accentSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BreatheTheme.radius.pill,
  },
  levelText: {
    fontFamily: HomeFonts.bold,
    fontSize: 12,
    color: HomeStudioTheme.leaf,
  },
  timing: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: BreatheTheme.textSecondary,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 28,
    color: BreatheTheme.textPrimary,
    letterSpacing: -0.6,
    marginBottom: 6,
  },
  benefit: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 16,
    color: HomeStudioTheme.leaf,
    marginBottom: 4,
  },
  useWhen: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: BreatheTheme.textSecondary,
    marginBottom: 12,
  },
  description: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: BreatheTheme.text,
    lineHeight: 22,
    marginBottom: 16,
  },
  noteCard: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: BreatheTheme.surface,
    padding: 12,
    borderRadius: BreatheTheme.radius.sm,
    marginBottom: 10,
    alignItems: 'flex-start',
    borderWidth: 1,
    borderColor: BreatheTheme.borderLight,
  },
  proTipCard: { backgroundColor: HomeStudioTheme.accentWash },
  noteText: {
    flex: 1,
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: BreatheTheme.textSecondary,
    lineHeight: 19,
  },
  proTipText: { color: BreatheTheme.text },
  durationLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: BreatheTheme.textMuted,
    marginTop: 8,
    marginBottom: 12,
  },
  durationHint: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: BreatheTheme.textMuted,
    textAlign: 'center',
    marginTop: 12,
  },
  footer: {
    paddingHorizontal: BreatheTheme.spacing.lg,
    paddingBottom: Platform.OS === 'ios' ? 8 : 16,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: BreatheTheme.borderLight,
    backgroundColor: BreatheTheme.appBackground,
  },
  error: {
    padding: BreatheTheme.spacing.lg,
    fontFamily: HomeFonts.medium,
    color: BreatheTheme.text,
  },
})
