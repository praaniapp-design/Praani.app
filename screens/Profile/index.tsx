import * as React from 'react'
import { Alert, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import { StackNavigationProp } from '@react-navigation/stack'
import { AccountSection } from '../../components/billing/AccountSection'
import { BreatheSettingsSection } from '../../components/profile/BreatheSettingsSection'
import { HomeFonts } from '../../constants/HomeTypography'
import { AppConfig } from '../../constants/AppConfig'
import { tabBarFloatingBottomInset } from '../../constants/TabTheme'
import YogaTheme from '../../constants/YogaTheme'
import { useAppDispatch } from '../../hooks'
import { usePwaInstall } from '../../hooks/usePwaInstall'
import { reset } from '../../redux/meditationSlice'
import { resetOnboarding } from '../../redux/moodSlice'
import { resetYoga } from '../../redux/yogaSlice'
import { ProfileParamList } from '../../types'
import { openURL } from '../../utils'
import { Icon } from '../../components/ui/Icon'
import type { IconName } from '../../components/ui/Icon'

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
    <TouchableOpacity
      style={[styles.row, isLast && styles.rowLast]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.rowIcon, destructive && styles.rowIconDestructive]}>
        <Icon name={icon} size={20} color={destructive ? '#B45309' : '#5B4FCF'} />
      </View>
      <View style={styles.rowText}>
        <Text style={[styles.rowTitle, destructive && styles.rowTitleDestructive]}>{title}</Text>
        {subtitle ? <Text style={styles.rowSubtitle}>{subtitle}</Text> : null}
      </View>
      <Icon name="chevron-forward" size={18} color={YogaTheme.textMuted} />
    </TouchableOpacity>
  )
}

export default function ProfileScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets()
  const scrollBottom = tabBarFloatingBottomInset(insets)
  const dispatch = useAppDispatch()
  const { isInstalled, canPromptInstall, promptInstall, isIosSafari } = usePwaInstall()

  const clearAllData = () => {
    Alert.alert(
      'Clear all data',
      'Delete meditation and yoga progress from this device? This cannot be undone.',
      [
        {
          text: 'Clear all',
          style: 'destructive',
          onPress: () => {
            dispatch(reset())
            dispatch(resetYoga())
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

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: scrollBottom }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Profile</Text>
        <Text style={styles.subtitle}>Account, membership, and app preferences</Text>

        <AccountSection />

        <BreatheSettingsSection />

        <Text style={styles.sectionLabel}>App</Text>
        <View style={styles.card}>
          {Platform.OS === 'web' && !isInstalled ? (
            <ProfileRow
              icon="download-outline"
              title="Install app"
              subtitle="Add Hey Linda to your home screen"
              onPress={handleInstall}
              isLast={false}
            />
          ) : null}
          <ProfileRow
            icon="shield-checkmark-outline"
            title="Privacy policy"
            onPress={() => openURL(AppConfig.privacyPolicyUrl)}
          />
          <ProfileRow
            icon="information-circle-outline"
            title="About Hey Linda"
            onPress={() => navigation.navigate('AboutScreen')}
            isLast={false}
          />
          <ProfileRow
            icon="calendar-outline"
            title="Customize daily routine"
            subtitle="Your breathe → yoga → listen stack for Start"
            onPress={() => {
              const parent = navigation.getParent() as {
                navigate: (name: string) => void
              } | null
              parent?.navigate('DailyRoutineEditor')
            }}
            isLast={false}
          />
          <ProfileRow
            icon="apps-outline"
            title="Compare home designs (3 options)"
            subtitle="Readiness · Studio · Editorial previews"
            onPress={() => {
              const parent = navigation.getParent() as {
                navigate: (tab: string, cfg?: { screen: string }) => void
              } | null
              parent?.navigate('Home', { screen: 'HomeDesignGallery' })
            }}
            isLast={false}
          />
          <ProfileRow
            icon="refresh-outline"
            title="Replay welcome questions"
            subtitle="3 short steps, then return to Home"
            onPress={() => {
              Alert.alert(
                'Replay welcome?',
                'You will answer 3 quick questions again, then land on your Home screen.',
                [{ text: 'Cancel' }, { text: 'Replay', onPress: () => dispatch(resetOnboarding()) }]
              )
            }}
            isLast
          />
        </View>

        <Text style={styles.sectionLabel}>Danger zone</Text>
        <View style={styles.card}>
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
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: YogaTheme.appBackground,
  },
  scroll: {
    paddingHorizontal: YogaTheme.spacing.lg,
  },
  title: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 30,
    color: YogaTheme.text,
    letterSpacing: -0.8,
    marginTop: 8,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: YogaTheme.textSecondary,
    marginTop: 4,
    marginBottom: 20,
  },
  sectionLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 12,
    color: YogaTheme.textMuted,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 10,
    marginTop: 8,
  },
  card: {
    backgroundColor: YogaTheme.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(21, 34, 56, 0.06)',
    overflow: 'hidden',
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#152238',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 12,
      },
      android: { elevation: 3 },
      web: { boxShadow: '0 4px 16px rgba(21, 34, 56, 0.06)' },
      default: {},
    }),
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(21, 34, 56, 0.06)',
    gap: 12,
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#F0EEFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowIconDestructive: {
    backgroundColor: '#FFFBEB',
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 16,
    color: YogaTheme.text,
  },
  rowTitleDestructive: {
    color: '#B45309',
  },
  rowSubtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: YogaTheme.textSecondary,
  },
})
