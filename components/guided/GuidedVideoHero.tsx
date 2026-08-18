import React from 'react'
import { Image, Platform, StyleSheet, Text, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { GuidedSessionTheme } from '../../constants/GuidedSessionTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'
import type { GuidedPlaylist } from '../../data/guidedVideos'
import { guidedPlaylistCover } from '../../data/guidedPlaylistCovers'
import { HomeLeafButton } from '../home/studio/HomeLeafButton'

type Props = {
  playlist: GuidedPlaylist
  sessionCount: number
  totalMinutesLabel: string
  currentDay?: number
  percentComplete?: number
  ctaLabel?: string
  onContinue?: () => void
}

function heroMetaChips(playlist: GuidedPlaylist): string[] {
  const chips: string[] = []
  const badges = playlist.badges ?? []
  const hay = `${playlist.title} ${playlist.subtitle} ${badges.join(' ')}`
  if (/beginner/i.test(hay)) chips.push('Beginner')
  const duration = badges.find((b) => /min/i.test(b))
  if (duration) {
    const n = duration.replace(/[^0-9]/g, '')
    chips.push(n ? `~${n} min/day` : duration)
  }
  if (/no face|body only|faceless/i.test(hay)) chips.push('No Face')
  for (const badge of badges) {
    if (chips.length >= 3) break
    if (/corporate course|beginner|min|no face|body only|faceless/i.test(badge)) continue
    chips.push(badge)
  }
  return chips.slice(0, 3)
}

export function GuidedVideoHero({
  playlist,
  sessionCount,
  totalMinutesLabel,
  currentDay,
  percentComplete,
  ctaLabel,
  onContinue,
}: Props): React.ReactElement {
  const isCourse = playlist.kind === 'course'
  const chips = heroMetaChips(playlist)
  const subtitleParts = [
    playlist.channel,
    `${sessionCount} lesson${sessionCount === 1 ? '' : 's'}`,
  ].filter(Boolean)
  const showJourney = isCourse && currentDay != null && sessionCount > 0
  const pct = Math.max(0, Math.min(100, percentComplete ?? 0))

  return (
    <View style={styles.wrap}>
      <Image
        source={guidedPlaylistCover(playlist.id)}
        style={styles.photo}
        resizeMode="cover"
        accessibilityIgnoresInvertColors
      />
      <LinearGradient
        colors={['rgba(11,20,18,0.15)', 'rgba(11,20,18,0.62)', 'rgba(11,20,18,0.96)']}
        locations={[0, 0.38, 1]}
        style={styles.gradient}
        pointerEvents="none"
      />
      <View style={styles.textBlock}>
        <Text style={styles.kicker}>
          {playlist.library === 'stretch'
            ? 'STRETCH LIBRARY'
            : playlist.library === 'workout'
            ? 'WORKOUT LIBRARY'
            : playlist.library === 'meditation'
            ? 'MEDITATION LIBRARY'
            : isCourse
            ? 'CORPORATE COURSE'
            : 'GUIDED STUDIO'}
        </Text>
        <Text style={styles.title} numberOfLines={2}>
          {playlist.title}
        </Text>
        <Text style={styles.sub} numberOfLines={1}>
          {subtitleParts.join(' · ') || playlist.subtitle}
        </Text>
        {chips.length > 0 ? (
          <View style={styles.chipRow}>
            {chips.map((chip) => (
              <View key={chip} style={styles.chip}>
                <Text style={styles.chipText}>{chip}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {showJourney ? (
          <View style={styles.journey}>
            <Text style={styles.dayLabel}>
              DAY {currentDay} OF {sessionCount}
            </Text>
            <View style={styles.barTrack}>
              <View style={[styles.barFill, { width: `${pct}%` }]} />
            </View>
            <Text style={styles.pct}>{pct}% complete</Text>
          </View>
        ) : totalMinutesLabel ? (
          <Text style={styles.metaLine}>
            {sessionCount} {isCourse ? 'lessons' : 'sessions'} · {totalMinutesLabel}
          </Text>
        ) : null}

        {onContinue && ctaLabel ? <HomeLeafButton label={ctaLabel} onPress={onContinue} /> : null}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 8,
    minHeight: 200,
    borderRadius: GuidedSessionTheme.heroRadius,
    overflow: 'hidden',
    backgroundColor: HomeStudioTheme.forestDeep,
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
    paddingHorizontal: 18,
    paddingBottom: 18,
    paddingTop: 40,
  },
  kicker: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.8,
    color: '#4ADE80',
    marginBottom: 6,
  },
  title: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 26,
    color: '#FFFFFF',
    letterSpacing: -0.5,
    lineHeight: 30,
    marginBottom: 4,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: HomeStudioTheme.textSecondary,
    marginBottom: 10,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 14,
  },
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(251, 246, 236, 0.16)',
    backgroundColor: 'rgba(11, 20, 18, 0.35)',
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  chipText: {
    fontFamily: HomeFonts.medium,
    fontSize: 10,
    color: HomeStudioTheme.textSecondary,
    letterSpacing: 0.2,
  },
  journey: {
    marginBottom: 14,
  },
  dayLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 13,
    letterSpacing: 1.2,
    color: HomeStudioTheme.cream,
    marginBottom: 8,
  },
  barTrack: {
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(251, 246, 236, 0.22)',
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 2,
    backgroundColor: '#4ADE80',
  },
  pct: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    color: HomeStudioTheme.textMuted,
    marginTop: 6,
  },
  metaLine: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: HomeStudioTheme.textMuted,
    marginBottom: 12,
  },
})
