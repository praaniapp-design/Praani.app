import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { HomeFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'
import { Icon } from '../ui/Icon'

type Props = {
  title: string
  stepsLine: string
  onPress: () => void
}

/** Entry into the multi-step daily reset (breathe → yoga → listen). */
export function HomeResetStackRow({ title, stepsLine, onPress }: Props): React.ReactElement {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.88}
      accessibilityRole="button"
      accessibilityLabel={`Daily reset: ${title}. ${stepsLine}`}
    >
      <View style={styles.iconWrap}>
        <Icon name="layers-outline" size={20} color={HomeStudioTheme.leaf} />
      </View>
      <View style={styles.textWrap}>
        <Text style={styles.eyebrow}>DAILY RESET</Text>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.steps} numberOfLines={1}>
          {stepsLine}
        </Text>
      </View>
      <Icon name="chevron-forward" size={18} color="#8A8FA3" />
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: 'rgba(255,255,255,0.04)',
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(92,225,230,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: { flex: 1 },
  eyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.2,
    color: '#8A8FA3',
  },
  title: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: '#FFFFFF',
    marginTop: 2,
  },
  steps: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: '#A1A1B5',
    marginTop: 2,
  },
})
