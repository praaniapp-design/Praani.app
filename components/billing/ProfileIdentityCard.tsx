import React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { ProductCopy } from '../../constants/ProductCopy'
import { useEntitlements } from '../../hooks/useEntitlements'
import { formatIndianMobile } from '../../services/billing/indianPhone'

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase()
  }
  return name.trim().slice(0, 2).toUpperCase() || '?'
}

type Props = {
  onJoinPress?: () => void
}

/** Page identity header — not a card. */
export function ProfileIdentityCard({ onJoinPress }: Props): React.ReactElement {
  const {
    isConfigured,
    isPro,
    username,
    displayName,
    planExpiresAt,
    lastSyncError,
    bootstrapComplete,
  } = useEntitlements()

  if (isConfigured && !bootstrapComplete) {
    return (
      <View style={styles.wrap}>
        <Text style={styles.muted}>Loading…</Text>
      </View>
    )
  }

  // Display name is optional; mobile is the account id. Never invent a fake name.
  const name = displayName?.trim() || (username || isPro ? 'Member' : 'Guest')
  const expiresLabel =
    planExpiresAt != null
      ? new Date(planExpiresAt).toLocaleDateString(undefined, {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        })
      : null

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <View style={[styles.avatar, isPro && styles.avatarPro]}>
          <Text style={styles.avatarText}>{initialsFromName(name)}</Text>
        </View>
        <View style={styles.textCol}>
          <Text style={styles.name}>{name}</Text>
          {username ? (
            <Text style={styles.meta}>{formatIndianMobile(username)}</Text>
          ) : (
            <Text style={styles.meta}>{ProductCopy.profile.guestHint}</Text>
          )}
          {isPro ? (
            <Text style={styles.status}>
              {expiresLabel
                ? `${ProductCopy.profile.membershipStatus} · ${ProductCopy.profile.membershipExpiry} ${expiresLabel}`
                : ProductCopy.profile.membershipStatus}
            </Text>
          ) : onJoinPress ? (
            <Pressable onPress={onJoinPress} accessibilityRole="button">
              <Text style={styles.joinLink}>{ProductCopy.profile.joinBenefit}</Text>
            </Pressable>
          ) : (
            <Text style={styles.status}>{ProductCopy.profile.guestHint}</Text>
          )}
        </View>
        <View style={[styles.badge, isPro ? styles.badgePro : styles.badgeGuest]}>
          <Text style={[styles.badgeText, isPro ? styles.badgeTextPro : styles.badgeTextGuest]}>
            {isPro ? ProductCopy.profile.memberBadge : ProductCopy.profile.guestBadge}
          </Text>
        </View>
      </View>
      {lastSyncError ? <Text style={styles.warn}>{lastSyncError}</Text> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: PraaniTheme.spacing.xl,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: PraaniTheme.spacing.md,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: PraaniTheme.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarPro: {
    backgroundColor: PraaniTheme.primaryLight,
  },
  avatarText: {
    fontFamily: HomeFonts.bold,
    fontSize: 18,
    color: PraaniTheme.primary,
  },
  textCol: { flex: 1, gap: 2 },
  name: {
    fontFamily: DisplayFonts.bold,
    fontSize: PraaniTheme.type.heading.fontSize,
    lineHeight: PraaniTheme.type.heading.lineHeight,
    color: PraaniTheme.ink,
    letterSpacing: -0.2,
  },
  meta: {
    fontFamily: HomeFonts.medium,
    fontSize: PraaniTheme.type.label.fontSize,
    lineHeight: PraaniTheme.type.label.lineHeight,
    color: PraaniTheme.sub,
  },
  status: {
    fontFamily: HomeFonts.medium,
    fontSize: PraaniTheme.type.label.fontSize,
    lineHeight: PraaniTheme.type.label.lineHeight,
    color: PraaniTheme.muted,
    marginTop: 2,
  },
  joinLink: {
    fontFamily: HomeFonts.semiBold,
    fontSize: PraaniTheme.type.label.fontSize,
    lineHeight: PraaniTheme.type.label.lineHeight,
    color: PraaniTheme.primary,
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  badgePro: {
    backgroundColor: PraaniTheme.primaryLight,
    borderColor: PraaniTheme.primary,
  },
  badgeGuest: {
    backgroundColor: PraaniTheme.card,
    borderColor: PraaniTheme.border,
  },
  badgeText: {
    fontFamily: HomeFonts.bold,
    fontSize: PraaniTheme.type.caption.fontSize,
    letterSpacing: 0.3,
  },
  badgeTextPro: { color: PraaniTheme.primary },
  badgeTextGuest: { color: PraaniTheme.sub },
  muted: {
    fontFamily: HomeFonts.medium,
    fontSize: PraaniTheme.type.body.fontSize,
    color: PraaniTheme.sub,
  },
  warn: {
    color: PraaniTheme.danger,
    fontSize: PraaniTheme.type.label.fontSize,
    marginTop: PraaniTheme.spacing.sm,
  },
})
