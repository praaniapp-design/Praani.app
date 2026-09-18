/**
 * HomeJourneyCard
 *
 * Matches the look of HomeRitualHero exactly — photo background, gradient
 * overlay, serif title, chain pills, white Start button.
 */
import * as Haptics from 'expo-haptics'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useMemo } from 'react'
import { Image, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'

import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { Icon } from '../ui/Icon'
import type { IconName } from '../ui/Icon'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'
import { useAppDispatch } from '../../hooks/useAppDispatch'
import { useAppSelector } from '../../hooks/useAppSelector'
import { journeyTotalMinutes } from '../../redux/journeySlice'
import type { JourneyBlock, JourneyBlockType, Journey } from '../../redux/journeySlice'
import type { DailyRoutineStep } from '../../data/resetProtocols'
import { resolveMainStackNavigation } from '../../utils/navigateToMain'
import { startResetFlow } from '../../utils/resetFlowNavigation'
import type { MainStackParamList } from '../../types'
import type { RootState } from '../../redux/store'

// ─── Static hero image — a serene yoga/wellness scene ────────────────────────
const JOURNEY_IMAGE = require('../../assets/images/yoga/courses/morning-flow.webp')

// ─── Per-type icon ─────────────────────────────────────────────────────────────
const TYPE_ICON: Record<JourneyBlockType, IconName> = {
  breathe: 'ellipse-outline',
  move: 'body-outline',
  listen: 'headset-outline',
}

const TYPE_LABEL: Record<JourneyBlockType, string> = {
  breathe: 'Breathe',
  move: 'Yoga',
  listen: 'Meditate',
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
export function journeyBlocksToSteps(blocks: JourneyBlock[]): DailyRoutineStep[] {
  return blocks.map((b): DailyRoutineStep => {
    if (b.type === 'breathe') {
      return {
        modality: 'breathe',
        techniqueId: b.activityId,
        durationSec: b.durationSec,
        label: b.activityLabel,
      }
    }
    if (b.type === 'move') {
      return { modality: 'yoga', courseId: b.activityId, label: b.activityLabel }
    }
    return { modality: 'listen', soundTrackId: b.activityId, label: b.activityLabel }
  })
}

// ─── Component ────────────────────────────────────────────────────────────────
export function HomeJourneyCard(): React.ReactElement {
  const dispatch = useAppDispatch()
  const nav = useNavigation() as unknown as StackNavigationProp<MainStackParamList>

  const { journeys, activeJourneyId } = useAppSelector((s: RootState) => s.journey)
  const journey: Journey | null =
    journeys.find((j: Journey) => j.id === activeJourneyId) ?? journeys[0] ?? null

  const haptic = (style: 'medium' | 'light') => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(
        style === 'medium' ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light
      )
    }
  }

  const handleBegin = () => {
    if (!journey || journey.blocks.length === 0) {
      return
    }
    haptic('medium')
    startResetFlow(
      dispatch,
      resolveMainStackNavigation(nav),
      journey.id,
      journeyBlocksToSteps(journey.blocks)
    )
  }

  const handleEdit = () => {
    haptic('light')
    nav.navigate('JourneyBuilder', journey ? { journeyId: journey.id } : undefined)
  }

  const handleBuild = () => {
    haptic('light')
    nav.navigate('JourneyBuilder', undefined)
  }

  const chainGroups = useMemo(() => {
    if (!journey?.blocks.length) {
      return []
    }
    const totals: Partial<Record<JourneyBlockType, number>> = {}
    const order: JourneyBlockType[] = []
    for (const block of journey.blocks) {
      if (totals[block.type] === undefined) {
        totals[block.type] = 0
        order.push(block.type)
      }
      totals[block.type]! += block.durationSec
    }
    return order.map((type) => ({ type, totalSec: totals[type]! }))
  }, [journey?.blocks])

  // ── Empty state — same card shell, no image ───────────────────────────────
  if (!journey || journey.blocks.length === 0) {
    return (
      <View style={styles.card}>
        <Image source={JOURNEY_IMAGE} style={styles.image} resizeMode="cover" />
        <LinearGradient
          colors={['rgba(10,11,20,0.05)', 'rgba(10,11,20,0.45)', 'rgba(10,11,20,0.92)']}
          locations={[0, 0.45, 1]}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.content}>
          <Text style={styles.eyebrow}>YOUR JOURNEY</Text>
          <Text style={styles.title}>Build your daily practice</Text>
          <Text style={styles.emptyBody}>
            Mix breathing, yoga, and meditation into one seamless sequence.
          </Text>
          <TouchableOpacity style={styles.startBtn} onPress={handleBuild} activeOpacity={0.9}>
            <Icon name="add" size={15} color="#0A0B14" />
            <Text style={styles.startText}>Build Journey</Text>
          </TouchableOpacity>
        </View>
      </View>
    )
  }

  const totalMin = journeyTotalMinutes(journey)

  return (
    <View style={styles.card}>
      <Image source={JOURNEY_IMAGE} style={styles.image} resizeMode="cover" />
      <LinearGradient
        colors={['rgba(10,11,20,0.0)', 'rgba(10,11,20,0.38)', 'rgba(10,11,20,0.90)']}
        locations={[0, 0.42, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.content}>
        {/* Top */}
        <Text style={styles.eyebrow}>YOUR JOURNEY</Text>

        {/* Journey name + steps */}
        <View>
          <Text style={styles.title}>{journey.name}</Text>

          <View style={styles.chain}>
            {chainGroups.map((group, i) => (
              <React.Fragment key={group.type}>
                {i > 0 ? (
                  <Icon
                    name="chevron-forward"
                    size={13}
                    color="rgba(255,255,255,0.45)"
                    style={styles.chainArrow}
                  />
                ) : null}
                <View style={styles.chainStep}>
                  <View style={styles.chainIcon}>
                    <Icon name={TYPE_ICON[group.type]} size={14} color={HomeStudioTheme.leaf} />
                  </View>
                  <Text style={styles.chainLabel}>{TYPE_LABEL[group.type]}</Text>
                  <Text style={styles.chainMin}>{Math.round(group.totalSec / 60)}m</Text>
                </View>
              </React.Fragment>
            ))}
          </View>

          {/* Bottom row */}
          <View style={styles.bottomRow}>
            <TouchableOpacity style={styles.startBtn} onPress={handleBegin} activeOpacity={0.9}>
              <Icon name="play" size={15} color="#0A0B14" />
              <Text style={styles.startText}>Start · {totalMin} min</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleEdit}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Text style={styles.customize}>Edit Journey</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  )
}

// ─── Styles — copied from HomeRitualHero ─────────────────────────────────────
const styles = StyleSheet.create({
  card: {
    marginTop: 16,
    marginBottom: 16,
    height: 264,
    borderRadius: 28,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  image: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'space-between',
  },
  eyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.6,
    color: HomeStudioTheme.leaf,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 28,
    color: '#FFFFFF',
    letterSpacing: -0.4,
    lineHeight: 32,
  },
  emptyBody: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: 'rgba(255,255,255,0.85)',
    lineHeight: 18,
    marginTop: 8,
  },
  chain: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    flexWrap: 'wrap',
    rowGap: 6,
  },
  chainArrow: { marginHorizontal: 4 },
  chainStep: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  chainIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(92,225,230,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chainLabel: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: '#FFFFFF',
  },
  chainMin: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    color: 'rgba(255,255,255,0.85)',
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  startBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  startText: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    color: '#0A0B14',
  },
  customize: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: '#FFFFFF',
  },
})
