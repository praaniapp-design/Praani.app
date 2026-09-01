import { useNavigation } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'
import * as Haptics from 'expo-haptics'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useMemo } from 'react'
import { Image, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { DisplayFonts, HomeFonts } from '../../../constants/HomeTypography'
import { PraaniTheme } from '../../../constants/HomeStudioTheme'
import { useAppDispatch } from '../../../hooks/useAppDispatch'
import { useAppSelector } from '../../../hooks/useAppSelector'
import { journeyTotalMinutes } from '../../../redux/journeySlice'
import type { Journey, JourneyBlock, JourneyBlockType } from '../../../redux/journeySlice'
import type { RootState } from '../../../redux/store'
import type { MainStackParamList } from '../../../types'
import { startResetFlow } from '../../../utils/resetFlowNavigation'
import { Icon } from '../../ui/Icon'
import type { IconName } from '../../ui/Icon'
import { journeyBlocksToSteps } from '../HomeJourneyCard'

const JOURNEY_IMAGE = require('../../../assets/images/yoga/courses/morning-flow.webp')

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

export function SanctumRitualFlowCard(): React.ReactElement {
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
    startResetFlow(dispatch, nav, journey.id, journeyBlocksToSteps(journey.blocks))
  }

  const handleEdit = () => {
    haptic('light')
    nav.navigate('JourneyBuilder', journey ? { journeyId: journey.id } : undefined)
  }

  const handleBuild = () => {
    haptic('light')
    nav.navigate('JourneyBuilder', undefined)
  }

  if (!journey || journey.blocks.length === 0) {
    return (
      <View style={styles.card}>
        <Image source={JOURNEY_IMAGE} style={styles.image} resizeMode="cover" />
        <LinearGradient
          colors={['rgba(10,11,20,0.15)', 'rgba(10,11,20,0.65)', 'rgba(10,11,20,0.95)']}
          locations={[0, 0.45, 1]}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.content}>
          <Text style={styles.eyebrow}>YOUR DAILY ROUTINE</Text>
          <Text style={styles.title}>Build your practice sequence</Text>
          <Text style={styles.emptyBody}>
            Combine breathwork, movement, and soundscapes into a single daily flow.
          </Text>
          <TouchableOpacity style={styles.startBtn} onPress={handleBuild} activeOpacity={0.9}>
            <Icon name="add" size={15} color={PraaniTheme.ink} />
            <Text style={styles.startText}>Build Sequence</Text>
          </TouchableOpacity>
        </View>
      </View>
    )
  }

  const totalMin = journeyTotalMinutes(journey)

  const chainGroups = useMemo(() => {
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
  }, [journey.blocks])

  return (
    <View style={styles.card}>
      <Image source={JOURNEY_IMAGE} style={styles.image} resizeMode="cover" />
      <LinearGradient
        colors={['rgba(10,11,20,0.08)', 'rgba(10,11,20,0.48)', 'rgba(10,11,20,0.92)']}
        locations={[0, 0.4, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.content}>
        <View style={styles.topSection}>
          <Text style={styles.eyebrow}>YOUR DAILY RITUAL</Text>
          <Text style={styles.title}>{journey.name}</Text>
        </View>

        <View style={styles.bottomSection}>
          {/* Multi-step connected sequence capsules */}
          <View style={styles.chain}>
            {chainGroups.map((group, i) => (
              <React.Fragment key={group.type}>
                {i > 0 ? (
                  <Icon
                    name="chevron-forward"
                    size={12}
                    color="rgba(255,255,255,0.4)"
                    style={styles.chainArrow}
                  />
                ) : null}
                <View style={styles.chainStep}>
                  <View style={styles.chainIcon}>
                    <Icon name={TYPE_ICON[group.type]} size={12} color={PraaniTheme.primary} />
                  </View>
                  <Text style={styles.chainLabel}>{TYPE_LABEL[group.type]}</Text>
                  <Text style={styles.chainMin}>{Math.round(group.totalSec / 60)}m</Text>
                </View>
              </React.Fragment>
            ))}
          </View>

          {/* Action Row */}
          <View style={styles.bottomRow}>
            <TouchableOpacity style={styles.startBtn} onPress={handleBegin} activeOpacity={0.9}>
              <Icon name="play" size={15} color={PraaniTheme.ink} />
              <Text style={styles.startText}>Start Sequence · {totalMin}m</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={handleEdit} hitSlop={10}>
              <Text style={styles.customize}>Customize</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 24,
    height: 252,
    borderRadius: 28,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: PraaniTheme.border,
  },
  image: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'space-between',
  },
  topSection: {},
  eyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.6,
    color: PraaniTheme.card,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 28,
    color: '#FFFFFF',
    letterSpacing: -0.4,
    lineHeight: 32,
    marginTop: 4,
  },
  emptyBody: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
    lineHeight: 18,
    marginTop: 8,
  },
  bottomSection: {},
  chain: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    flexWrap: 'wrap',
    rowGap: 6,
  },
  chainArrow: { marginHorizontal: 4 },
  chainStep: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  chainIcon: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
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
    color: 'rgba(255,255,255,0.65)',
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  startBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: PraaniTheme.card,
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingVertical: 11,
  },
  startText: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    color: PraaniTheme.ink,
  },
  customize: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: 'rgba(255,255,255,0.75)',
  },
})
