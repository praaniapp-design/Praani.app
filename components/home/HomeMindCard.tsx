/** Home entry to the guided "What's on your mind?" flow — light studio card, no sphere. */
import React from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'

export function HomeMindCard({ onPress, compact }: { onPress: () => void; compact?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      testID="home-mind-card"
      accessibilityRole="button"
      accessibilityLabel="What's on your mind? Tell Praani in 3 taps"
      style={({ pressed }) => [
        s.card,
        compact && { paddingVertical: 12, marginBottom: 10 },
        pressed && { transform: [{ scale: 0.985 }], opacity: 0.96 },
      ]}
    >
      <View
        style={[
          s.glow,
          Platform.OS === 'web'
            ? ({
                backgroundColor: 'transparent',
                backgroundImage:
                  'radial-gradient(closest-side, rgba(181,207,168,.45), transparent)',
              } as object)
            : null,
        ]}
        pointerEvents="none"
      />
      <View style={{ flex: 1 }}>
        <Text style={[s.t, compact && { fontSize: 19 }]} numberOfLines={1}>
          What's on your mind?
        </Text>
        <Text style={s.sub}>Tell Praani in 3 taps</Text>
      </View>
      <View style={s.arrow}>
        <Text style={s.arrowT}>→</Text>
      </View>
    </Pressable>
  )
}

const s = StyleSheet.create({
  card: {
    marginHorizontal: 20,
    marginTop: 6,
    marginBottom: 12,
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderRadius: 22,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    backgroundColor: '#14231D',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(220,235,225,.10)',
    ...(Platform.OS === 'web'
      ? ({
          boxShadow: '0 10px 28px rgba(31,76,63,.10), inset 0 1px 0 rgba(238,243,238,0.06)',
        } as object)
      : {
          shadowColor: '#1F4C3F',
          shadowOpacity: 0.1,
          shadowRadius: 18,
          shadowOffset: { width: 0, height: 8 },
          elevation: 3,
        }),
  },
  glow: {
    position: 'absolute',
    right: -30,
    top: -40,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(181,207,168,.28)',
  },
  t: {
    color: HomeStudioTheme.ink,
    fontFamily: 'Fraunces_400Regular',
    fontSize: 21,
    letterSpacing: -0.4,
  },
  sub: {
    color: '#9DB0A6',
    fontFamily: 'Fraunces_400Regular_Italic',
    fontStyle: 'italic',
    fontSize: 14,
    marginTop: 3,
  },
  arrow: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: HomeStudioTheme.forest,
  },
  arrowT: { color: '#0B1411', fontSize: 17 },
})
