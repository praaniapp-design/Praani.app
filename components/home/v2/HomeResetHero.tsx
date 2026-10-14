/** Home "For right now" — the one reset Praani picked, with the reason. Evergreen card, no sphere. */
import React from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { HomeStudioTheme as T } from '../../../constants/HomeStudioTheme'
import type { ResetTrack } from '../../../moment/content/resets'
import { fmtDuration } from '../../../moment/utils/duration'

export function HomeResetHero({
  track,
  picked,
  because,
  onBegin,
  compact,
  proof,
}: {
  track: ResetTrack
  picked: string
  because: string
  onBegin: () => void
  compact?: boolean
  proof?: string
}) {
  return (
    <Pressable
      onPress={onBegin}
      accessibilityRole="button"
      accessibilityLabel={`${picked}. ${track.title}. ${because}. Begin`}
      testID="home-reset-hero"
      style={({ pressed }) => [
        s.card,
        compact && { paddingVertical: 14 },
        pressed && { transform: [{ scale: 0.988 }] },
      ]}
    >
      <View
        style={[
          s.wash,
          Platform.OS === 'web'
            ? ({
                backgroundColor: 'transparent',
                backgroundImage:
                  'radial-gradient(closest-side, rgba(111,162,133,.28), transparent)',
              } as object)
            : null,
        ]}
        pointerEvents="none"
      />
      <View style={s.eyeRow}>
        <View style={s.dot} />
        <Text style={s.eyebrow} numberOfLines={1}>
          {compact ? picked.replace(/^Praani picked this/i, 'Picked') : picked}
        </Text>
      </View>
      <Text style={[s.title, compact && { fontSize: 23, lineHeight: 28 }]}>{track.title}</Text>
      <Text style={s.because} numberOfLines={2}>
        {because}
      </Text>
      <View style={s.ctaRow}>
        <View
          style={[
            s.begin,
            Platform.OS === 'web'
              ? ({
                  backgroundImage: 'linear-gradient(180deg,#9EDAB4,#7FC39A)',
                  boxShadow: '0 8px 28px rgba(143,209,168,.22), inset 0 1px 0 rgba(255,255,255,.35)',
                } as object)
              : null,
          ]}
        >
          <Svg width={11} height={12} viewBox="0 0 11 12">
            <Path
              d="M1.5 1.2v9.6c0 .5.5.8.9.5l7.4-4.8c.4-.3.4-.8 0-1.1L2.4.7c-.4-.3-.9 0-.9.5z"
              fill="#0B1411"
            />
          </Svg>
          <Text style={s.beginT}>Begin</Text>
          <Text style={s.beginD}>{fmtDuration(track.duration_sec)}</Text>
        </View>
        {proof ? (
          <Text style={s.proof} numberOfLines={2} testID="home-proof">
            {proof}
          </Text>
        ) : null}
      </View>
    </Pressable>
  )
}

const s = StyleSheet.create({
  card: {
    marginHorizontal: 24,
    marginBottom: 16,
    paddingVertical: 24,
    paddingHorizontal: 24,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#14231D',
    borderWidth: 1,
    borderColor: 'rgba(143,209,168,.10)',
    ...(Platform.OS === 'web'
      ? ({
          backgroundImage: 'radial-gradient(120% 90% at 85% 0%,rgba(143,209,168,.12) 0%,rgba(20,35,29,0) 60%),linear-gradient(180deg,#172821 0%,#121F1A 100%)',
          boxShadow: 'inset 0 1px 0 rgba(238,243,238,0.05)',
        } as object)
      : {
          shadowColor: '#1F4C3F',
          shadowOpacity: 0.1,
          shadowRadius: 18,
          shadowOffset: { width: 0, height: 8 },
          elevation: 3,
        }),
  },
  wash: {
    position: 'absolute',
    right: -50,
    top: -60,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'transparent',
  },
  eyeRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#E9C98B' },
  eyebrow: {
    flexShrink: 1,
    color: '#9DB0A6',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 11,
    letterSpacing: 1.3,
    textTransform: 'uppercase',
  },
  title: {
    color: T.ink,
    fontFamily: 'Fraunces_400Regular',
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: -0.6,
    marginTop: 12,
  },
  because: {
    color: '#9DB0A6',
    fontFamily: 'Fraunces_400Regular_Italic',
    fontStyle: 'italic',
    fontSize: 16,
    marginTop: 8,
  },
  ctaRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 24 },
  proof: {
    flex: 1,
    color: '#9DB0A6',
    fontFamily: 'Inter_500Medium',
    fontSize: 13,
    lineHeight: 17,
  },
  begin: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingLeft: 16,
    paddingRight: 14,
    minHeight: 50,
    borderRadius: 999,
    backgroundColor: T.forest,
  },
  beginT: { color: '#0B1411', fontFamily: 'Fraunces_400Regular', fontSize: 17 },
  beginD: {
    color: 'rgba(11,20,17,.72)',
    fontFamily: 'Inter_500Medium',
    fontSize: 12.5,
    paddingLeft: 9,
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderLeftColor: 'rgba(11,20,17,.25)',
  },
})
