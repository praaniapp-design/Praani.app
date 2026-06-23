import { StackNavigationProp } from '@react-navigation/stack'
import { SCREEN_SCROLL_STYLE } from '../constants/screenScrollStyle'
import { webMaxWidth } from '../constants/responsive'
import React from 'react'
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { HomeEditorialCard } from '../components/home/HomeEditorialCard'
import AppTheme from '../constants/AppTheme'
import { HomeFonts } from '../constants/HomeTypography'
import { HOME_FEATURE_ROW } from '../data/homeFeatures'
import type { MainStackParamList } from '../types'
import { Icon } from '../components/ui/Icon'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'HomeExplore'>
  route: { params?: { showBuildProgram?: boolean } }
}

export function HomeExploreScreen({ navigation, route }: Props): React.ReactElement {
  const showBuildProgram = route.params?.showBuildProgram ?? false

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.back}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Icon name="chevron-back" size={24} color={AppTheme.hub.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Explore studio</Text>
        <View style={styles.back} />
      </View>
      <ScrollView
        style={SCREEN_SCROLL_STYLE}
        contentContainerStyle={[styles.scroll, webMaxWidth()]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sub}>
          Full library — breathe, yoga, listen, and sound. Your home screen stays focused on
          today&apos;s reset.
        </Text>
        <View style={styles.row}>
          {HOME_FEATURE_ROW.map((feature, i) => (
            <HomeEditorialCard
              key={feature.id}
              feature={feature}
              entranceDelay={i * 60}
              onPress={() => navigation.navigate(feature.route)}
            />
          ))}
        </View>
        {showBuildProgram ? (
          <TouchableOpacity
            style={styles.programCard}
            onPress={() => navigation.navigate('YogaHome')}
            activeOpacity={0.9}
          >
            <Text style={styles.programEyebrow}>PROGRAM</Text>
            <Text style={styles.programTitle}>Build a program</Text>
            <Text style={styles.programSub}>
              Chair yoga and desk protocols — start a multi-day track
            </Text>
          </TouchableOpacity>
        ) : null}
        <TouchableOpacity style={styles.linkRow} onPress={() => navigation.navigate('CheckIn')}>
          <Text style={styles.linkText}>Full daily check-in →</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: AppTheme.hub.appBackground,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingBottom: 8,
  },
  back: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontFamily: HomeFonts.bold,
    fontSize: 17,
    color: AppTheme.hub.text,
  },
  scroll: {
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: AppTheme.hub.textSecondary,
    lineHeight: 20,
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  programCard: {
    marginTop: 24,
    padding: 20,
    borderRadius: 16,
    backgroundColor: AppTheme.hub.surface,
    borderWidth: 1,
    borderColor: AppTheme.hub.borderLight,
    ...AppTheme.shadows.card,
  },
  programEyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.4,
    color: AppTheme.hub.textMuted,
    marginBottom: 6,
  },
  programTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 18,
    color: AppTheme.hub.text,
  },
  programSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: AppTheme.hub.textSecondary,
    marginTop: 4,
  },
  linkRow: {
    marginTop: 28,
    paddingVertical: 12,
  },
  linkText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: AppTheme.hub.textSecondary,
  },
})
