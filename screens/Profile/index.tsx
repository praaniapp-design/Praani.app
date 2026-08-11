import * as React from 'react'
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import { StackNavigationProp } from '@react-navigation/stack'

import { AccountSection } from '../../components/billing/AccountSection'
import { HabitGlassCard } from '../../components/habits/HabitGlassCard'
import { HomeEveningBackdrop } from '../../components/home/HomeEveningBackdrop'
import { BreatheSettingsSection } from '../../components/profile/BreatheSettingsSection'
import { Icon } from '../../components/ui/Icon'
import type { IconName } from '../../components/ui/Icon'
import { AppConfig } from '../../constants/AppConfig'
import { HabitTheme } from '../../constants/HabitTheme'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { webMaxWidth } from '../../constants/responsive'
import { SCREEN_SCROLL_STYLE } from '../../constants/screenScrollStyle'
import { tabBarFloatingBottomInset } from '../../constants/TabTheme'
import { useAppDispatch } from '../../hooks'
import { usePwaInstall } from '../../hooks/usePwaInstall'
import { resetHabits } from '../../redux/habitsSlice'
import { resetJourneys } from '../../redux/journeySlice'
import { reset } from '../../redux/meditationSlice'
import { resetYoga } from '../../redux/yogaSlice'
import { ProfileParamList } from '../../types'
import { openURL } from '../../utils'

type Props = {
  navigation: StackNavigationProp<ProfileParamList, 'ProfileScreen'>
}

type RowProps = {
  icon: IconName
  title: string
  subtitle?: string
  onPress: () => void
  destructive?: boolean
  isLast?: boolean
}

function ProfileRow({ icon, title, subtitle, onPress, destructive, isLast }: RowProps) {
  return (
    <Pressable
      style={[styles.row, isLast && styles.rowLast]}
      onPress={onPress}
      accessibilityRole="button"
    >
      <View style={[styles.rowIcon, destructive && styles.rowIconDestructive]}>
        <Icon name={icon} size={18} color={destructive ? '#F4B23E' : HabitTheme.accent} />
      </View>
      <View style={styles.rowText}>
        <Text style={[styles.rowTitle, destructive && styles.rowTitleDestructive]}>{title}</Text>
        {subtitle ? <Text style={styles.rowSubtitle}>{subtitle}</Text> : null}
      </View>
      <Icon name="chevron-forward" size={16} color={HabitTheme.textMuted} />
    </Pressable>
  )
}

export default function ProfileScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets()
  const scrollBottom = tabBarFloatingBottomInset(insets, 16)
  const dispatch = useAppDispatch()
  const { isInstalled, canPromptInstall, promptInstall, isIosSafari } = usePwaInstall()

  const clearAllData = () => {
    Alert.alert(
      'Clear all data',
      'Delete practice history, habits, and journeys from this device? This cannot be undone.',
      [
        {
          text: 'Clear all',
          style: 'destructive',
          onPress: () => {
            dispatch(reset())
            dispatch(resetYoga())
            dispatch(resetJourneys())
            dispatch(resetHabits())
          },
        },
        { text: 'Cancel' },
      ]
    )
  }

  const clearYogaOnly = () => {
    Alert.alert(
      'Clear yoga progress',
      'Reset streaks, badges, and session history on this device?',
      [
        { text: 'Clear yoga', style: 'destructive', onPress: () => dispatch(resetYoga()) },
        { text: 'Cancel' },
      ]
    )
  }

  const handleInstall = () => {
    if (canPromptInstall) {
      void promptInstall()
      return
    }
    if (Platform.OS === 'web' && isIosSafari && !isInstalled) {
      Alert.alert('Add to Home Screen', 'Tap Share, then "Add to Home Screen".')
    }
  }

  const showInstall = Platform.OS === 'web' && !isInstalled

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={['#152034', '#0C101A', HabitTheme.bg]}
        locations={[0, 0.4, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <HomeEveningBackdrop />
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
        <ScrollView
          style={SCREEN_SCROLL_STYLE}
          contentContainerStyle={[styles.scroll, webMaxWidth(), { paddingBottom: scrollBottom }]}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.kicker}>ACCOUNT</Text>
          <Text style={styles.title}>Profile</Text>
          <Text style={styles.subtitle}>Account, preferences, and data</Text>

          <AccountSection />

          <BreatheSettingsSection />

          <Text style={styles.sectionLabel}>App</Text>
          <HabitGlassCard style={styles.listCard}>
            {showInstall ? (
              <ProfileRow
                icon="download-outline"
                title="Install app"
                subtitle="Add to your home screen"
                onPress={handleInstall}
              />
            ) : null}
            <ProfileRow
              icon="shield-checkmark-outline"
              title="Privacy policy"
              onPress={() => openURL(AppConfig.privacyPolicyUrl)}
              isLast={false}
            />
            <ProfileRow
              icon="information-circle-outline"
              title="About"
              onPress={() => navigation.navigate('AboutScreen')}
              isLast
            />
          </HabitGlassCard>

          <Text style={styles.sectionLabel}>Data</Text>
          <HabitGlassCard style={styles.listCard}>
            <ProfileRow
              icon="leaf-outline"
              title="Clear yoga progress"
              onPress={clearYogaOnly}
              destructive
            />
            <ProfileRow
              icon="trash-outline"
              title="Clear all data"
              onPress={clearAllData}
              destructive
              isLast
            />
          </HabitGlassCard>
        </ScrollView>
      </SafeAreaView>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: HabitTheme.bg },
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 20 },
  kicker: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.6,
    color: HabitTheme.accent,
    marginTop: 8,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 34,
    color: HabitTheme.text,
    letterSpacing: -0.6,
    marginTop: 4,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HabitTheme.textMuted,
    marginTop: 4,
    marginBottom: 20,
  },
  sectionLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 12,
    letterSpacing: 0.5,
    color: HabitTheme.textMuted,
    textTransform: 'uppercase',
    marginBottom: 12,
    marginTop: 4,
  },
  listCard: {
    paddingHorizontal: 4,
    paddingVertical: 4,
    marginBottom: 18,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: HabitTheme.hairline,
    gap: 12,
  },
  rowLast: { borderBottomWidth: 0 },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: HabitTheme.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowIconDestructive: {
    backgroundColor: 'rgba(244,178,62,0.12)',
  },
  rowText: { flex: 1, gap: 2 },
  rowTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: HabitTheme.text,
  },
  rowTitleDestructive: { color: '#F4B23E' },
  rowSubtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: HabitTheme.textMuted,
  },
})
