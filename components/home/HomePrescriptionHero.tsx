import * as Haptics from 'expo-haptics'
import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import Svg, { Circle } from 'react-native-svg'
import { HomeFonts } from '../../constants/HomeTypography'
import type { Prescription } from '../../utils/homePrescription'
import type { DayPhase } from '../../utils/homeTheme'
import type { WellnessRecommendation } from '../../utils/wellnessRecommender'
import { Icon } from '../ui/Icon'

const RING_SIZE = 80
const STROKE = 6
const R = (RING_SIZE - STROKE) / 2
const C = 2 * Math.PI * R

function prescriptionEyebrow(phase: DayPhase): string {
  if (phase === 'evening' || phase === 'night') return 'FOR TONIGHT'
  if (phase === 'morning') return 'FOR THIS MORNING'
  return 'FOR TODAY'
}

type Props = {
  dayPhase: DayPhase
  prescription: Prescription
  ringProgress: number
  onPlay: (rec: WellnessRecommendation) => void
}

function CompactProgressRing({ progress }: { progress: number }) {
  const offset = C * (1 - progress)
  const percent = Math.round(progress * 100)

  return (
    <View style={ringStyles.wrap}>
      <Svg width={RING_SIZE} height={RING_SIZE}>
        <Circle
          cx={RING_SIZE / 2}
          cy={RING_SIZE / 2}
          r={R}
          stroke="rgba(255,255,255,0.1)"
          strokeWidth={STROKE}
          fill="none"
        />
        <Circle
          cx={RING_SIZE / 2}
          cy={RING_SIZE / 2}
          r={R}
          stroke="#5CE1E6"
          strokeWidth={STROKE}
          fill="none"
          strokeDasharray={`${C} ${C}`}
          strokeDashoffset={offset}
          strokeLinecap="round"
          rotation={-90}
          origin={`${RING_SIZE / 2}, ${RING_SIZE / 2}`}
        />
      </Svg>
      <View style={ringStyles.center}>
        <Text style={ringStyles.percent}>{percent}%</Text>
      </View>
    </View>
  )
}

const ringStyles = StyleSheet.create({
  wrap: {
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  percent: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 16,
    color: '#FFFFFF',
    letterSpacing: -0.2,
  },
})

export function HomePrescriptionHero({
  dayPhase,
  prescription,
  ringProgress,
  onPlay,
}: Props): React.ReactElement {
  const onPressPlay = () => {
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    onPlay(prescription.recommendation)
  }

  return (
    <LinearGradient
      colors={['rgba(92,225,230,0.15)', 'rgba(167,139,250,0.15)']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.card}
    >
      <View style={styles.inner}>
        <View style={styles.left}>
          <Text style={styles.eyebrow}>{prescriptionEyebrow(dayPhase)}</Text>
          <Text style={styles.title}>{prescription.title}</Text>
          <Text style={styles.sub}>{prescription.benefit}</Text>
        </View>
        <View style={styles.right}>
          <CompactProgressRing progress={ringProgress} />
          <TouchableOpacity style={styles.playBtn} onPress={onPressPlay} activeOpacity={0.9}>
            <Icon name="play" size={14} color="#000000" />
            <Text style={styles.playText}>Play</Text>
          </TouchableOpacity>
        </View>
      </View>
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  card: {
    marginTop: 16,
    marginBottom: 16,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
  },
  left: { flex: 1, paddingRight: 10 },
  right: { alignItems: 'center', gap: 12 },
  eyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.5,
    color: '#5CE1E6',
    marginBottom: 10,
  },
  title: {
    fontFamily: HomeFonts.bold,
    fontSize: 24,
    color: '#FFFFFF',
    letterSpacing: -0.3,
    lineHeight: 28,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: '#A1A1B5',
    lineHeight: 20,
    marginTop: 8,
    maxWidth: '95%',
  },
  playBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    paddingHorizontal: 18,
    paddingVertical: 10,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.35,
        shadowRadius: 8,
      },
      android: { elevation: 4 },
      default: {},
    }),
  },
  playText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: '#000000',
    letterSpacing: -0.1,
  },
})
