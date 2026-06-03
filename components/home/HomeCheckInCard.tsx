import React, { useMemo } from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import type { StackNavigationProp } from '@react-navigation/stack'
import AppTheme from '../../constants/AppTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { useAppSelector } from '../../hooks/useAppSelector'
import type { MainStackParamList } from '../../types'
import { recommendFromCheckin } from '../../utils/wellnessRecommender'
import { Icon } from '../ui/Icon'

type Props = {
  navigation: StackNavigationProp<MainStackParamList>
}

function todayKey(): string {
  return new Date().toISOString().slice(0, 10)
}

export function HomeCheckInCard({ navigation }: Props) {
  const checkins = useAppSelector((s) => s.mood?.dailyCheckins ?? [])
  const today = useMemo(() => checkins.find((c) => c.date === todayKey()), [checkins])

  if (!today) {
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('CheckIn')}
        activeOpacity={0.9}
      >
        <View style={styles.iconWrap}>
          <Icon name="pulse-outline" size={22} color={AppTheme.colors.brand.primary} />
        </View>
        <View style={styles.text}>
          <Text style={styles.title}>How are you today?</Text>
          <Text style={styles.sub}>60-second check-in · personalized session</Text>
        </View>
        <Icon name="chevron-forward" size={20} color={AppTheme.hub.textMuted} />
      </TouchableOpacity>
    )
  }

  const rec = recommendFromCheckin(today.primaryNeed, today.stress, new Date().getHours())

  const openRec = () => {
    if (rec.route === 'BreathingSession' && rec.params) {
      navigation.navigate('BreathingSession', rec.params as MainStackParamList['BreathingSession'])
      return
    }
    if (rec.route === 'GuidedSession' && rec.params) {
      navigation.navigate('GuidedSession', rec.params as MainStackParamList['GuidedSession'])
      return
    }
    if (rec.route === 'SoundTherapy') {
      navigation.navigate('SoundTherapy')
      return
    }
    navigation.navigate(rec.route as 'MeditoHome')
  }

  return (
    <TouchableOpacity style={[styles.card, styles.cardRec]} onPress={openRec} activeOpacity={0.9}>
      <Text style={styles.recEyebrow}>FOR YOUR DAY</Text>
      <Text style={styles.title}>{rec.title}</Text>
      <Text style={styles.sub}>{rec.subtitle}</Text>
      <Text style={styles.cta}>Start now →</Text>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: AppTheme.hub.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: AppTheme.hub.borderLight,
    ...AppTheme.shadows.card,
  },
  cardRec: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    backgroundColor: '#1C1917',
    borderColor: 'transparent',
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: AppTheme.hub.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1 },
  recEyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.5,
    color: AppTheme.dark.accentTeal,
    marginBottom: 6,
  },
  title: {
    fontFamily: HomeFonts.bold,
    fontSize: 17,
    color: AppTheme.hub.text,
  },
  cardRecTitle: { color: '#fff' },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: AppTheme.hub.textSecondary,
    marginTop: 2,
  },
  cta: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: AppTheme.dark.accentTeal,
    marginTop: 10,
  },
})
