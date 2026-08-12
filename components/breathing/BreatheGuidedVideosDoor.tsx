import React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import BreatheTheme from '../../constants/BreatheTheme'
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
      <LinearGradient
        colors={['rgba(13,148,136,0.22)', 'rgba(13,148,136,0.08)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.iconWell}>
        <Icon name="videocam-outline" size={20} color={BreatheTheme.accent} />
      </View>
      <View style={styles.copy}>
        <Text style={styles.title}>Guided breath videos</Text>
        <Text style={styles.sub}>6 follow-along sessions · box, 4-7-8, coherent</Text>
      </View>
      <Icon name="chevron-forward" size={20} color={BreatheTheme.accent} />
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
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(13,148,136,0.35)',
    overflow: 'hidden',
    gap: 12,
  },
  pressed: { opacity: 0.92 },
  iconWell: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(13,148,136,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: { flex: 1, minWidth: 0 },
  title: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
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
