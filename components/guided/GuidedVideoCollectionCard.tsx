import React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { GuidedSessionTheme } from '../../constants/GuidedSessionTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import type { GuidedPlaylist } from '../../data/guidedVideos'
import { playlistSessionSummary } from '../../data/guidedVideos'
import { Icon } from '../ui/Icon'

type Props = {
  playlist: GuidedPlaylist
  onPress: () => void
  accent?: string
}

export function GuidedVideoCollectionCard({
  playlist,
  onPress,
  accent = GuidedSessionTheme.accent,
}: Props): React.ReactElement {
  const summary = playlistSessionSummary(playlist.id)
  const isCourse = playlist.kind === 'course'
  const badges = playlist.badges?.slice(0, 3) ?? []

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.wrap, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={`Open ${playlist.title}, ${summary.count} ${
        isCourse ? 'lessons' : 'sessions'
      }`}
    >
      <View style={styles.copy}>
        {isCourse ? <Text style={[styles.kindLabel, { color: accent }]}>COURSE</Text> : null}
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
        <Text style={[styles.meta, { color: accent }]}>
          {isCourse
            ? `${summary.count} lessons`
            : `${summary.count} session${summary.count === 1 ? '' : 's'}`}
          {summary.totalMinutesLabel ? ` · ${summary.totalMinutesLabel}` : ''}
        </Text>
      </View>
      <View style={[styles.chevronWell, { borderColor: `${accent}55` }]}>
        <Icon name="chevron-forward" size={18} color={accent} />
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: GuidedSessionTheme.cardRadius,
    borderWidth: 1,
    borderColor: GuidedSessionTheme.surfaceBorder,
    backgroundColor: GuidedSessionTheme.surface,
    padding: 16,
    marginBottom: 12,
    gap: 12,
  },
  pressed: { opacity: 0.92 },
  copy: { flex: 1, minWidth: 0 },
  kindLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.4,
    marginBottom: 4,
  },
  title: {
    fontFamily: HomeFonts.bold,
    fontSize: 17,
    color: GuidedSessionTheme.text,
    letterSpacing: -0.2,
    marginBottom: 4,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: GuidedSessionTheme.textMuted,
    marginBottom: 8,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 8,
  },
  badge: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: GuidedSessionTheme.surfaceBorder,
    backgroundColor: 'rgba(255,255,255,0.04)',
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  badgeText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 10,
    color: GuidedSessionTheme.textSecondary,
  },
  meta: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
  },
  chevronWell: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: GuidedSessionTheme.accentSoft,
  },
})
