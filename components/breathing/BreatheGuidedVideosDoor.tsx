import React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import BreatheTheme from '../../constants/BreatheTheme'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { Icon } from '../ui/Icon'

type Props = {
  onPress: () => void
}

/** Entry from Breathe hub into guided breath video sessions. */
export function BreatheGuidedVideosDoor({ onPress }: Props): React.ReactElement {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.wrap, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel="Guided breath videos, six follow-along sessions"
    >
      <View style={styles.iconWell}>
        <Icon name="videocam-outline" size={20} color={HomeStudioTheme.leaf} />
      </View>
      <View style={styles.copy}>
        <Text style={styles.title}>Guided breath videos</Text>
        <Text style={styles.sub}>6 follow-along sessions · box, 4-7-8, coherent</Text>
      </View>
      <Icon name="chevron-forward" size={20} color={HomeStudioTheme.leaf} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 20,
    marginBottom: 4,
    padding: 16,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: BreatheTheme.border,
    backgroundColor: BreatheTheme.cardBackground,
    gap: 12,
    ...BreatheTheme.shadows.card,
  },
  pressed: { opacity: 0.92 },
  iconWell: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: HomeStudioTheme.accentWash,
    borderWidth: 1,
    borderColor: HomeStudioTheme.accentLine,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: { flex: 1, minWidth: 0 },
  title: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 17,
    color: BreatheTheme.text,
    letterSpacing: -0.2,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: BreatheTheme.textSecondary,
    marginTop: 2,
  },
})
