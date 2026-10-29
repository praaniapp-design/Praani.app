import { StackNavigationProp } from '@react-navigation/stack'
import { SCREEN_SCROLL_STYLE } from '../constants/screenScrollStyle'
import { webMaxWidth } from '../constants/responsive'
import React from 'react'
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { HomeEditorialCard } from '../components/home/HomeEditorialCard'
import { PraaniTheme } from '../constants/HomeStudioTheme'
import { HomeFonts } from '../constants/HomeTypography'
import { HOME_FEATURE_ROW } from '../data/homeFeatures'
import type { MainStackParamList } from '../types'
import { Icon } from '../components/ui/Icon'
import { goBackOrHome } from '../utils/navigateToMain'
import { STRETCH_HOME_ENABLED } from '../constants/stretchGate'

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
          onPress={() => goBackOrHome(navigation)}
          style={styles.back}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Icon name="chevron-back" size={24} color={PraaniTheme.ink} />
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
        {showBuildProgram && STRETCH_HOME_ENABLED ? (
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
        <TouchableOpacity
          style={styles.linkRow}
          onPress={() => navigation.navigate('MindFlow', { entry: 'home' })}
        >
          <Text style={styles.linkText}>What's on your mind? →</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: PraaniTheme.canvas,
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
    color: PraaniTheme.ink,
  },
  scroll: {
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.sub,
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
    backgroundColor: PraaniTheme.card,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    ...PraaniTheme.shadowCard,
  },
  programEyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.4,
    color: PraaniTheme.muted,
    marginBottom: 6,
  },
  programTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 18,
    color: PraaniTheme.ink,
  },
  programSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.sub,
    marginTop: 4,
  },
  linkRow: {
    marginTop: 28,
    paddingVertical: 12,
  },
  linkText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: PraaniTheme.primary,
  },
})
