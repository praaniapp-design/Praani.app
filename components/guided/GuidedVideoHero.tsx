import React from 'react'
import { Image, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { GuidedSessionTheme } from '../../constants/GuidedSessionTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme, PraaniTheme } from '../../constants/night/HomeStudioTheme'
import type { GuidedPlaylist } from '../../data/guidedVideos'
import { guidedPlaylistCover } from '../../data/guidedPlaylistCovers'
import { Icon } from '../ui/Icon'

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
  if (/beginner/i.test(hay)) {
    chips.push('Beginner')
  }
  const duration = badges.find((b) => /min/i.test(b))
  if (duration) {
    const n = duration.replace(/[^0-9]/g, '')
    chips.push(n ? `~${n} min/day` : duration)
  }
  if (/no face|body only|faceless/i.test(hay)) {
    chips.push('No Face')
  }
  for (const badge of badges) {
    if (chips.length >= 3) {
      break
    }
    if (/corporate course|beginner|min|no face|body only|faceless/i.test(badge)) {
      continue
    }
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
      <View style={styles.body}>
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
        <Text style={styles.sub} numberOfLines={2}>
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

        {onContinue && ctaLabel ? (
          <TouchableOpacity
            style={styles.cta}
            onPress={onContinue}
            activeOpacity={0.88}
            accessibilityRole="button"
            accessibilityLabel={ctaLabel}
          >
            <Icon name="play" size={12} color="#0B1411" style={styles.ctaPlay} />
            <Text style={styles.ctaText}>{ctaLabel}</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 8,
    borderRadius: GuidedSessionTheme.heroRadius,
    overflow: 'hidden',
    backgroundColor: PraaniTheme.card,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    shadowColor: PraaniTheme.shadowCard.shadowColor,
    shadowOffset: PraaniTheme.shadowCard.shadowOffset,
    shadowOpacity: PraaniTheme.shadowCard.shadowOpacity,
    shadowRadius: PraaniTheme.shadowCard.shadowRadius,
    elevation: PraaniTheme.shadowCard.elevation,
  },
  photo: {
    width: '100%',
    height: 176,
    ...Platform.select({
      web: { objectFit: 'cover' as const, objectPosition: 'center 40%' },
      default: {},
    }),
  },
  body: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    gap: 4,
  },
  kicker: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.8,
    color: GuidedSessionTheme.leaf,
    marginBottom: 4,
  },
  title: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 24,
    color: PraaniTheme.ink,
    letterSpacing: -0.5,
    lineHeight: 28,
    marginBottom: 2,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    lineHeight: 18,
    color: HomeStudioTheme.textSecondary,
    marginBottom: 8,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: HomeStudioTheme.accentLine,
    backgroundColor: HomeStudioTheme.accentWash,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  chipText: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    color: HomeStudioTheme.textSecondary,
    letterSpacing: 0.2,
  },
  journey: {
    marginBottom: 12,
  },
  dayLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    letterSpacing: 1.2,
    color: PraaniTheme.ink,
    marginBottom: 8,
  },
  barTrack: {
    height: 5,
    borderRadius: 3,
    backgroundColor: PraaniTheme.primaryLight,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 2,
    backgroundColor: GuidedSessionTheme.leaf,
  },
  pct: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    color: HomeStudioTheme.textMuted,
    marginTop: 6,
  },
  metaLine: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HomeStudioTheme.textMuted,
    marginBottom: 12,
  },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
    height: 44,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: PraaniTheme.primary,
    marginTop: 4,
  },
  ctaPlay: { marginLeft: 1 },
  ctaText: {
    fontFamily: HomeFonts.bold,
    fontSize: 15,
    color: '#0B1411',
  },
})
