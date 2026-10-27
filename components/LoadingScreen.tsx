import * as React from 'react'
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native'
import { PraaniTheme } from '../constants/HomeStudioTheme'
import { HomeFonts } from '../constants/HomeTypography'

interface Props {
  loading?: boolean
  label?: string
}

/** Soft Praani loading — canvas + forest spinner (no flat Expo Paper void). */
export const LoadingScreen: React.FC<Props> = ({
  loading = false,
  label = 'Opening studio…',
}) => {
  if (!loading) {
    return null
  }

  return (
    <View style={styles.root} accessibilityRole="progressbar" accessibilityLabel={label}>
      <ActivityIndicator testID="activity-indicator" color={PraaniTheme.primary} size="large" />
      <Text style={styles.label}>{label}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: PraaniTheme.canvas,
    gap: 14,
    paddingHorizontal: 24,
  },
  label: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.sub,
    letterSpacing: -0.1,
  },
})

export default LoadingScreen
