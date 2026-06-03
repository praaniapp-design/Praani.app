import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { HomeFonts } from '../../../constants/HomeTypography'
import AppTheme from '../../../constants/AppTheme'
import { Icon } from '../../ui/Icon'

type Props = {
  onBack: () => void
  label?: string
  dark?: boolean
}

export function HomeConceptBackHeader({
  onBack,
  label = 'Back to compare',
  dark = false,
}: Props): React.ReactElement {
  const insets = useSafeAreaInsets()
  const color = dark ? '#FFFFFF' : AppTheme.hub.text

  return (
    <View style={[styles.wrap, { paddingTop: insets.top + 4 }]}>
      <TouchableOpacity style={styles.btn} onPress={onBack} accessibilityRole="button">
        <Icon name="chevron-back" size={22} color={color} />
        <Text style={[styles.text, { color }]}>{label}</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 12,
    paddingBottom: 8,
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  text: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
  },
})
