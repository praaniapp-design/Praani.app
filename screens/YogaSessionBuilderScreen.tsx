import React, { useMemo, useState } from 'react'
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { ScreenScrollView } from '../components/ScreenScrollView'
import { PoseIllustration } from '../components/yoga/PoseIllustration'
import { Icon } from '../components/ui/Icon'
import type { IconName } from '../components/ui/Icon'
import { StackNavigationProp } from '@react-navigation/stack'
import type { DifficultyRank } from '../data/yoga-types'
import {
  CUSTOM_SESSION_INTENT_OPTIONS,
  getCustomSessionTemplate,
} from '../data/yoga/custom-session-templates'
import type { CustomSessionIntent } from '../data/yoga/custom-session-templates'
import { buildCustomSessionPlan } from '../engine/customSessionGenerator'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import YogaTheme from '../constants/YogaTheme'
import type { MainStackParamList } from '../types'
import { useContentAccess } from '../hooks/useContentAccess'
import { goBackOrHome } from '../utils/navigateToMain'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'YogaSessionBuilder'>
}

type Step = 'setup' | 'review'

const INTENT_ICONS: Record<string, IconName> = {
  energize: 'sunny-outline',
  unwind: 'moon-outline',
  strengthen: 'barbell-outline',
  mobilize: 'body-outline',
  release: 'water-outline',
}

const DURATION_OPTIONS = [
  { id: 8 as const, label: '8 min', hint: 'Express' },
  { id: 15 as const, label: '15 min', hint: 'Full flow' },
  { id: 20 as const, label: '20 min', hint: 'Deeper holds' },
]

const LEVEL_OPTIONS: { label: string; value: DifficultyRank; hint: string }[] = [
  { label: 'Gentle', value: 0, hint: 'Beginner-friendly' },
  { label: 'Regular', value: 1, hint: 'Some standing challenge' },
]

function formatHold(seconds?: number): string {
  if (!seconds) {
    return ''
  }
  if (seconds < 60) {
    return `${seconds}s`
  }
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return s > 0 ? `${m}m ${s}s` : `${m}m`
}

export const YogaSessionBuilderScreen: React.FC<Props> = ({ navigation }) => {
  const { tryCustomYogaSession } = useContentAccess()
  const [step, setStep] = useState<Step>('setup')
  const [intent, setIntent] = useState<CustomSessionIntent>('energize')
  const [durationMinutes, setDurationMinutes] = useState<8 | 15 | 20>(15)
  const [difficultyRank, setDifficultyRank] = useState<DifficultyRank>(0)

  const template = getCustomSessionTemplate(intent)

  const plan = useMemo(
    () =>
      buildCustomSessionPlan({
        intent,
        durationMinutes,
        difficultyRank,
      }),
    [intent, durationMinutes, difficultyRank]
  )

  const poseCount = plan.sequence.filter((p) => p.pose_slug !== 'corpse').length

  const onReview = () => setStep('review')

  const onStart = () => {
    if (!tryCustomYogaSession()) {
      return
    }
    navigation.navigate('GuidedSession', {
      customSession: {
        sequence: plan.sequence,
        restBetweenPoses: plan.restBetweenPoses,
        colorAccent: plan.colorAccent,
        title: plan.title,
        durationMinutes,
      },
    })
  }

  const onBack = () => {
    if (step === 'review') {
      setStep('setup')
      return
    }
    goBackOrHome(navigation as never)
  }

  if (step === 'review') {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <ScreenScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.backRow}>
            <HeaderBackButton onPress={onBack} accessibilityLabel="Edit choices" />
            <TouchableOpacity onPress={onBack} activeOpacity={0.7}>
              <Text style={styles.backLink}>Edit choices</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.eyebrow}>Your session</Text>
          <Text style={styles.title}>{plan.title}</Text>
          <Text style={styles.sub}>{plan.subtitle}</Text>

          <View style={styles.metaRow}>
            <View style={styles.metaChip}>
              <Text style={styles.metaChipTxt}>{poseCount} poses</Text>
            </View>
            <View style={styles.metaChip}>
              <Text style={styles.metaChipTxt}>{durationMinutes} min</Text>
            </View>
          </View>

          {plan.phases.map((phase, idx) => (
            <View key={idx} style={styles.phaseCard}>
              <View style={styles.phaseHeader}>
                <View style={[styles.phaseDot, { backgroundColor: plan.colorAccent }]} />
                <View style={styles.phaseHeaderText}>
                  <Text style={styles.phaseLabel}>{phase.label}</Text>
                  <Text style={styles.phaseDesc}>{phase.description}</Text>
                </View>
              </View>
              {phase.poses.map((pose, pi) => (
                <View key={pose.slug} style={styles.poseRow}>
                  <Text style={styles.poseIndex}>{pi + 1}</Text>
                  <PoseIllustration poseSlug={pose.slug} style={styles.poseThumb} />
                  <Text style={styles.poseName}>{pose.name}</Text>
                  <Text style={styles.poseHold}>{formatHold(pose.seconds)}</Text>
                </View>
              ))}
            </View>
          ))}

          <View style={styles.savasanaNote}>
            <Text style={styles.savasanaLabel}>Closing rest</Text>
            <Text style={styles.savasanaTxt}>Savasana — integrate the practice</Text>
          </View>

          <TouchableOpacity style={styles.cta} onPress={onStart} activeOpacity={0.88}>
            <Text style={styles.ctaText}>Start session</Text>
          </TouchableOpacity>
        </ScreenScrollView>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScreenScrollView contentContainerStyle={styles.scroll}>
        <HeaderBackButton onPress={onBack} />
        <Text style={styles.eyebrow}>Custom practice</Text>
        <Text style={styles.title}>Build your flow</Text>
        <Text style={styles.sub}>
          Pick what you need today — each path is a complete class, not random poses.
        </Text>

        <Text style={styles.section}>What do you need?</Text>
        <View style={styles.intentList}>
          {CUSTOM_SESSION_INTENT_OPTIONS.map((opt) => {
            const selected = intent === opt.id
            const t = getCustomSessionTemplate(opt.id)
            return (
              <TouchableOpacity
                key={opt.id}
                style={[styles.intentCard, selected && styles.intentCardOn]}
                onPress={() => setIntent(opt.id)}
                activeOpacity={0.88}
              >
                <View style={[styles.intentIconWrap, selected && styles.intentIconWrapOn]}>
                  <Icon
                    name={INTENT_ICONS[opt.id] ?? 'body-outline'}
                    size={20}
                    color={selected ? YogaTheme.textPrimary : YogaTheme.accent}
                  />
                </View>
                <View style={styles.intentBody}>
                  <Text style={[styles.intentLabel, selected && styles.intentLabelOn]}>
                    {opt.label}
                  </Text>
                  <Text style={styles.intentHint}>{opt.hint}</Text>
                  <Text style={styles.intentTagline}>{t.tagline}</Text>
                </View>
              </TouchableOpacity>
            )
          })}
        </View>

        <Text style={styles.section}>How long?</Text>
        <View style={styles.pillRow}>
          {DURATION_OPTIONS.map((d) => (
            <TouchableOpacity
              key={d.id}
              style={[styles.pill, durationMinutes === d.id && styles.pillOn]}
              onPress={() => setDurationMinutes(d.id)}
            >
              <Text style={[styles.pillTxt, durationMinutes === d.id && styles.pillTxtOn]}>
                {d.label}
              </Text>
              <Text style={[styles.pillHint, durationMinutes === d.id && styles.pillHintOn]}>
                {d.hint}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.section}>Intensity</Text>
        <View style={styles.pillRow}>
          {LEVEL_OPTIONS.map((r) => (
            <TouchableOpacity
              key={r.value}
              style={[styles.pill, difficultyRank === r.value && styles.pillOn]}
              onPress={() => setDifficultyRank(r.value)}
            >
              <Text style={[styles.pillTxt, difficultyRank === r.value && styles.pillTxtOn]}>
                {r.label}
              </Text>
              <Text style={[styles.pillHint, difficultyRank === r.value && styles.pillHintOn]}>
                {r.hint}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.preview}>
          <Text style={styles.previewLabel}>Selected path</Text>
          <Text style={styles.previewTitle}>{template.title}</Text>
          <Text style={styles.previewSub}>
            {plan.phases.length} phases · ~{poseCount} poses
          </Text>
        </View>

        <TouchableOpacity style={styles.cta} onPress={onReview} activeOpacity={0.88}>
          <Text style={styles.ctaText}>Review flow</Text>
        </TouchableOpacity>
      </ScreenScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: YogaTheme.appBackground },
  scroll: { padding: YogaTheme.spacing.lg, paddingBottom: 48 },
  backRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  backLink: { fontSize: 16, fontWeight: '600', color: YogaTheme.accent },
  eyebrow: {
    fontSize: 14,
    fontWeight: '700',
    color: YogaTheme.accent,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginTop: 8,
  },
  title: { fontSize: 28, fontWeight: '700', color: YogaTheme.textPrimary, marginTop: 4 },
  sub: { fontSize: 15, color: YogaTheme.textSecondary, lineHeight: 22, marginBottom: 24 },
  section: {
    fontSize: 14,
    fontWeight: '700',
    color: YogaTheme.textMuted,
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  intentList: { gap: 10, marginBottom: 28 },
  intentCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
    borderRadius: YogaTheme.radius.lg,
    backgroundColor: YogaTheme.cardBackground,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
  },
  intentCardOn: {
    borderColor: YogaTheme.accent,
    backgroundColor: YogaTheme.accentLight,
  },
  poseThumb: {
    width: 36,
    height: 36,
    marginRight: 10,
  },
  intentIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(30,107,87,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  intentIconWrapOn: {
    backgroundColor: YogaTheme.accent,
  },
  intentIconLegacy: { fontSize: 28, marginRight: 14, marginTop: 2 },
  intentBody: { flex: 1 },
  intentLabel: { fontSize: 17, fontWeight: '700', color: YogaTheme.textPrimary },
  intentLabelOn: { color: YogaTheme.accent },
  intentHint: { fontSize: 14, color: YogaTheme.textSecondary, marginTop: 2 },
  intentTagline: {
    fontSize: 14,
    color: YogaTheme.textMuted,
    marginTop: 6,
    lineHeight: 18,
  },
  pillRow: { flexDirection: 'row', gap: 10, marginBottom: 28 },
  pill: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: YogaTheme.radius.lg,
    backgroundColor: YogaTheme.cardBackground,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
    alignItems: 'center',
  },
  pillOn: { backgroundColor: YogaTheme.accent, borderColor: YogaTheme.accent },
  pillTxt: { fontWeight: '700', fontSize: 15, color: YogaTheme.textSecondary },
  pillTxtOn: { color: '#FFFFFF' },
  pillHint: { fontSize: 12, color: YogaTheme.textMuted, marginTop: 4 },
  pillHintOn: { color: '#FFFFFF' },
  preview: {
    backgroundColor: YogaTheme.surfaceMuted,
    borderRadius: YogaTheme.radius.lg,
    padding: 16,
    marginBottom: 24,
  },
  previewLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: YogaTheme.textMuted,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  previewTitle: { fontSize: 18, fontWeight: '700', color: YogaTheme.textPrimary },
  previewSub: { fontSize: 14, color: YogaTheme.textSecondary, marginTop: 4 },
  metaRow: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  metaChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: YogaTheme.radius.pill,
    backgroundColor: YogaTheme.surfaceMuted,
  },
  metaChipTxt: { fontSize: 14, fontWeight: '600', color: YogaTheme.textSecondary },
  phaseCard: {
    backgroundColor: YogaTheme.cardBackground,
    borderRadius: YogaTheme.radius.lg,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
    padding: 16,
    marginBottom: 12,
  },
  phaseHeader: { flexDirection: 'row', marginBottom: 12 },
  phaseDot: { width: 4, borderRadius: 2, marginRight: 12 },
  phaseHeaderText: { flex: 1 },
  phaseLabel: { fontSize: 16, fontWeight: '700', color: YogaTheme.textPrimary },
  phaseDesc: { fontSize: 14, color: YogaTheme.textSecondary, marginTop: 4, lineHeight: 18 },
  poseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: YogaTheme.borderLight,
  },
  poseIndex: {
    width: 24,
    fontSize: 14,
    fontWeight: '600',
    color: YogaTheme.textMuted,
  },
  poseName: { flex: 1, fontSize: 15, color: YogaTheme.textPrimary },
  poseHold: { fontSize: 14, color: YogaTheme.textMuted, fontWeight: '500' },
  savasanaNote: {
    marginBottom: 24,
    padding: 14,
    borderRadius: YogaTheme.radius.lg,
    backgroundColor: YogaTheme.accentLight,
  },
  savasanaLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: YogaTheme.accent,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  savasanaTxt: { fontSize: 15, color: YogaTheme.textPrimary },
  cta: {
    backgroundColor: YogaTheme.accent,
    paddingVertical: 16,
    borderRadius: YogaTheme.radius.pill,
    alignItems: 'center',
  },
  ctaText: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
})
