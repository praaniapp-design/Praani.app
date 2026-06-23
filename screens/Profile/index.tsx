import * as React from 'react'
import { SCREEN_SCROLL_STYLE } from '../../constants/screenScrollStyle'
import { webMaxWidth } from '../../constants/responsive'
import { Alert, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import { StackNavigationProp } from '@react-navigation/stack'
import { AccountSection } from '../../components/billing/AccountSection'
import { HomeEveningBackdrop } from '../../components/home/HomeEveningBackdrop'
import { BreatheSettingsSection } from '../../components/profile/BreatheSettingsSection'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { AppConfig } from '../../constants/AppConfig'
import { tabBarFloatingBottomInset } from '../../constants/TabTheme'
import { useAppDispatch } from '../../hooks'
import { usePwaInstall } from '../../hooks/usePwaInstall'
import { reset } from '../../redux/meditationSlice'
import { resetOnboarding } from '../../redux/moodSlice'
import { resetJourneys } from '../../redux/journeySlice'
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
        <Icon name={icon} size={20} color={destructive ? '#F4B23E' : '#5CE1E6'} />
      </View>
      <View style={styles.rowText}>
        <Text style={[styles.rowTitle, destructive && styles.rowTitleDestructive]}>{title}</Text>
        {subtitle ? <Text style={styles.rowSubtitle}>{subtitle}</Text> : null}
      </View>
      <Icon name="chevron-forward" size={18} color="#8A8FA3" />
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
      'Delete all practice history from this device? This cannot be undone.',
      [
        {
          text: 'Clear all',
          style: 'destructive',
          onPress: () => {
            dispatch(reset())
            dispatch(resetYoga())
            dispatch(resetJourneys())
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
    <View style={styles.root}>
      <HomeEveningBackdrop />
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
        <ScrollView
          style={SCREEN_SCROLL_STYLE}
          contentContainerStyle={[styles.scroll, webMaxWidth(), { paddingBottom: scrollBottom }]}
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
              title="Build your Journey"
              subtitle="Customise your daily breathe → yoga → listen sequence"
              onPress={() => {
                const parent = navigation.getParent() as {
                  navigate: (name: string) => void
                } | null
                parent?.navigate('JourneyBuilder')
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
                  [
                    { text: 'Cancel' },
                    { text: 'Replay', onPress: () => dispatch(resetOnboarding()) },
                  ]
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
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0A0B14' },
  safe: {
    flex: 1,
  },
  scroll: {
    paddingHorizontal: 20,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 34,
    color: '#FFFFFF',
    letterSpacing: -0.6,
    marginTop: 12,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: '#8A8FA3',
    marginTop: 4,
    marginBottom: 20,
  },
  sectionLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    color: '#8A8FA3',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    marginBottom: 10,
    marginTop: 8,
  },
  card: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.07)',
    gap: 12,
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(92,225,230,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowIconDestructive: {
    backgroundColor: 'rgba(244,178,62,0.12)',
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 16,
    color: '#FFFFFF',
  },
  rowTitleDestructive: {
    color: '#F4B23E',
  },
  rowSubtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: '#8A8FA3',
  },
})
