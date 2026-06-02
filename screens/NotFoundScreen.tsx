import { useNavigation, NavigationProp } from '@react-navigation/native'
import * as React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { HomeFonts } from '../constants/HomeTypography'
import YogaTheme from '../constants/YogaTheme'
import { RootStackParamList } from '../types'

export default function NotFoundScreen() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>()

  const goHome = () => {
    if (navigation.canGoBack()) {
      navigation.goBack()
    } else {
      navigation.navigate('Root')
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <Text style={styles.title}>Page not found</Text>
      <Text style={styles.body}>
        This screen is not available. Return to the home screen to continue.
      </Text>
      <TouchableOpacity
        onPress={goHome}
        style={styles.link}
        accessibilityRole="button"
        accessibilityLabel="Return home"
      >
        <Text style={styles.linkText}>Return home</Text>
      </TouchableOpacity>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: YogaTheme.appBackground,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  title: {
    fontFamily: HomeFonts.bold,
    fontSize: 22,
    color: YogaTheme.text,
    marginBottom: 12,
  },
  body: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: YogaTheme.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  link: {
    backgroundColor: YogaTheme.accent,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: YogaTheme.radius.pill,
    minHeight: 48,
    justifyContent: 'center',
  },
  linkText: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: '#FFFFFF',
  },
})
