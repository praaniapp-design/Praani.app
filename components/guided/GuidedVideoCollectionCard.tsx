import React from 'react'
import { Image, Pressable, StyleSheet, Text, View } from 'react-native'
import { GuidedSessionTheme } from '../../constants/GuidedSessionTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import type { GuidedPlaylist } from '../../data/guidedVideos'
import { guidedPlaylistCover } from '../../data/guidedPlaylistCovers'
import { playlistSessionSummary } from '../../data/guidedVideos'
import { Icon } from '../ui/Icon'

type Props = {
  playlist: GuidedPlaylist
  onPress: () => void
}

export function GuidedVideoCollectionCard({ playlist, onPress }: Props): React.ReactElement {
  const summary = playlistSessionSummary(playlist.id)
  const isCourse = playlist.kind === 'course'
  const badges = playlist.badges?.slice(0, 3) ?? []
  const thumb = guidedPlaylistCover(playlist.id)
  const unit = isCourse
    ? summary.count === 1
      ? 'lesson'
      : 'lessons'
    : summary.count === 1
    ? 'session'
    : 'sessions'
  const meta = summary.totalMinutesLabel
    ? `${summary.count} ${unit} · ${summary.totalMinutesLabel}`
    : `${summary.count} ${unit}`

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.wrap, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={`Open ${playlist.title}, ${meta}`}
    >
      <View style={styles.thumb}>
        <Image source={thumb} style={styles.thumbImg} resizeMode="cover" />
        <View style={styles.playWell} pointerEvents="none">
          <View style={styles.playDot}>
            <Icon name="play" size={11} color="#FFFFFF" />
          </View>
        </View>
      </View>

      <View style={styles.copy}>
        {isCourse ? <Text style={styles.kindLabel}>COURSE</Text> : null}
        <Text style={styles.title} numberOfLines={2}>
          {playlist.title}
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
        <Text style={styles.meta}>{meta}</Text>
      </View>

      <View style={styles.chevronWell}>
        <Icon name="chevron-forward" size={16} color={GuidedSessionTheme.leaf} />
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: GuidedSessionTheme.surfaceBorder,
    backgroundColor: GuidedSessionTheme.surface,
    padding: 12,
    paddingRight: 10,
    marginBottom: 12,
    gap: 12,
    shadowColor: PraaniTheme.shadowCard.shadowColor,
    shadowOffset: PraaniTheme.shadowCard.shadowOffset,
    shadowOpacity: PraaniTheme.shadowCard.shadowOpacity,
    shadowRadius: PraaniTheme.shadowCard.shadowRadius,
    elevation: PraaniTheme.shadowCard.elevation,
  },
  pressed: { opacity: 0.92 },
  thumb: {
    width: 92,
    height: 78,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#EDE7DD',
  },
  thumbImg: {
    width: '100%',
    height: '100%',
  },
  playWell: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#4D8273',
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 2,
  },
  copy: { flex: 1, minWidth: 0 },
  kindLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.4,
    color: GuidedSessionTheme.leaf,
    marginBottom: 3,
  },
  title: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 20,
    color: GuidedSessionTheme.text,
    letterSpacing: -0.3,
    marginBottom: 3,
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
    backgroundColor: '#F3F0EA',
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
    color: GuidedSessionTheme.leaf,
  },
  chevronWell: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F5F2EC',
    borderWidth: 1,
    borderColor: GuidedSessionTheme.surfaceBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
