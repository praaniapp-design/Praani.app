import React from 'react'
import { Image, Platform, StyleSheet, Text, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { GuidedSessionTheme } from '../../constants/GuidedSessionTheme'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import type { GuidedPlaylist } from '../../data/guidedVideos'

type Props = {
  playlist: GuidedPlaylist
  sessionCount: number
  totalMinutesLabel: string
}

export function GuidedVideoHero({
  playlist,
  sessionCount,
  totalMinutesLabel,
}: Props): React.ReactElement {
  const isCourse = playlist.kind === 'course'
  const badges = playlist.badges ?? []

  return (
    <View style={styles.wrap}>
      <Image
        source={GuidedSessionTheme.heroImage}
        style={styles.photo}
        resizeMode="cover"
        accessibilityIgnoresInvertColors
      />
      <LinearGradient
        colors={['rgba(8,10,18,0.08)', 'rgba(8,10,18,0.55)', 'rgba(8,10,18,0.94)']}
        locations={[0, 0.45, 1]}
        style={styles.gradient}
        pointerEvents="none"
      />
      <View style={styles.textBlock} pointerEvents="none">
        <Text style={styles.kicker}>{isCourse ? 'CORPORATE COURSE' : 'GUIDED STUDIO'}</Text>
        <Text style={styles.title} numberOfLines={2}>
          {playlist.displayTitle ?? playlist.title}
        </Text>
        <Text style={styles.sub} numberOfLines={2}>
          {playlist.subtitle}
        </Text>
        {badges.length > 0 ? (
          <View style={styles.badgeRow}>
            {badges.map((badge) => (
              <View key={badge} style={styles.badge}>
                <Text style={styles.badgeText}>{badge}</Text>
              </View>
            ))}
          </View>
        ) : null}
        <View style={styles.pill}>
          <Text style={styles.pillText}>
            {isCourse
              ? `${sessionCount} lessons`
              : `${sessionCount} session${sessionCount === 1 ? '' : 's'}`}
            {totalMinutesLabel ? ` · ${totalMinutesLabel}` : ''}
          </Text>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 16,
    height: GuidedSessionTheme.heroHeight,
    borderRadius: GuidedSessionTheme.heroRadius,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: GuidedSessionTheme.surfaceBorder,
    backgroundColor: '#0C101A',
  },
  photo: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
    ...Platform.select({
      web: { objectFit: 'cover' as const, objectPosition: 'center 40%' },
      default: {},
    }),
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
  textBlock: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 18,
    paddingBottom: 16,
    paddingTop: 40,
  },
  kicker: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.8,
    color: GuidedSessionTheme.accent,
    marginBottom: 4,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 26,
    color: '#FFFFFF',
    letterSpacing: -0.5,
    lineHeight: 30,
    marginBottom: 4,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    lineHeight: 17,
    color: 'rgba(255,255,255,0.78)',
    marginBottom: 10,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  badge: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  badgeText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 10,
    color: 'rgba(255,255,255,0.88)',
    letterSpacing: 0.2,
  },
  pill: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: GuidedSessionTheme.accentBorder,
    backgroundColor: GuidedSessionTheme.accentSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  pillText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    color: GuidedSessionTheme.accent,
  },
})
