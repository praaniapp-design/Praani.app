import { Ionicons } from '@expo/vector-icons'
import { StackNavigationProp } from '@react-navigation/stack'
import * as React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { HomeFonts } from '../../constants/HomeTypography'
import YogaTheme from '../../constants/YogaTheme'
import { useAppSelector } from '../../hooks'
import { selectStreak, selectTotalSessions } from '../../redux/selectors'
import { MainStackParamList } from '../../types'

interface Props {
  navigation: StackNavigationProp<MainStackParamList, 'CompletedScreen'>
}

const Completed = ({ navigation }: Props) => {
  const totalSessions = useAppSelector(selectTotalSessions)
  const streak = useAppSelector(selectStreak)

  const goHome = () =>
    navigation.replace('Main', { screen: 'Home', params: { screen: 'HomeScreen' } })

  const goProgress = () => navigation.replace('Main', { screen: 'Progress' })

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.inner}>
        <Ionicons name="checkmark-circle" size={64} color={YogaTheme.success} style={styles.icon} />
        <Text style={styles.title}>Session complete</Text>
        <Text style={styles.description}>
          {totalSessions} meditation{totalSessions === 1 ? '' : 's'} logged on this device.
          {streak > 0 ? `\nYou're on a ${streak}-day streak.` : ''}
        </Text>
        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={goHome}
          accessibilityRole="button"
          accessibilityLabel="Done"
        >
          <Text style={styles.primaryBtnText}>Done</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.secondaryBtn}
          onPress={goProgress}
          accessibilityRole="button"
          accessibilityLabel="View progress"
        >
          <Text style={styles.secondaryBtnText}>View progress</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: YogaTheme.appBackground,
  },
  inner: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  icon: { marginBottom: 20 },
  title: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 28,
    color: YogaTheme.text,
    textAlign: 'center',
    marginBottom: 12,
    letterSpacing: -0.5,
  },
  description: {
    fontFamily: HomeFonts.medium,
    fontSize: 16,
    color: YogaTheme.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 36,
  },
  primaryBtn: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: YogaTheme.accent,
    paddingVertical: 14,
    borderRadius: YogaTheme.radius.pill,
    alignItems: 'center',
    marginBottom: 12,
    minHeight: 48,
    justifyContent: 'center',
  },
  primaryBtnText: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: '#FFFFFF',
  },
  secondaryBtn: {
    width: '100%',
    maxWidth: 320,
    paddingVertical: 14,
    borderRadius: YogaTheme.radius.pill,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: YogaTheme.border,
    minHeight: 48,
    justifyContent: 'center',
  },
  secondaryBtnText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 16,
    color: YogaTheme.text,
  },
})

export default Completed
