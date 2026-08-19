import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { HabitGlassCard } from '../habits/HabitGlassCard'
import { HabitTheme } from '../../constants/HabitTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import { useEntitlements } from '../../hooks/useEntitlements'
import { formatIndianMobile } from '../../services/billing/indianPhone'

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase()
  }
  return name.trim().slice(0, 2).toUpperCase() || '?'
}

export function ProfileIdentityCard(): React.ReactElement {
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
      <HabitGlassCard style={styles.card}>
        <Text style={styles.muted}>Loading your account…</Text>
      </HabitGlassCard>
    )
  }

  const name = displayName?.trim() || (isPro ? 'Member' : 'Guest')
  const expiresLabel =
    planExpiresAt != null
      ? new Date(planExpiresAt).toLocaleDateString(undefined, {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        })
      : null

  return (
    <HabitGlassCard style={[styles.card, isPro && styles.cardPro]} accentEdge>
      <View style={styles.headerRow}>
        <View style={[styles.avatar, isPro && styles.avatarPro]}>
          <Text style={styles.avatarText}>{initialsFromName(name)}</Text>
        </View>
        <View style={styles.headerText}>
          <Text style={styles.name}>{name}</Text>
          {username ? (
            <Text style={styles.phone}>{formatIndianMobile(username)}</Text>
          ) : (
            <Text style={styles.phone}>
              {isPro ? 'Yearly membership' : 'Add your details when you join'}
            </Text>
          )}
        </View>
        <View style={[styles.badge, isPro ? styles.badgePro : styles.badgeFree]}>
          <Text style={[styles.badgeText, isPro ? styles.badgeTextPro : styles.badgeTextFree]}>
            {isPro ? 'Member' : 'Browse'}
          </Text>
        </View>
      </View>

      {lastSyncError ? <Text style={styles.warn}>{lastSyncError}</Text> : null}

      <Text style={styles.statusLine}>
        {isPro
          ? expiresLabel
            ? `Yearly membership active until ${expiresLabel}`
            : 'Yearly membership is active'
          : 'Join to unlock the full library and complimentary headphones'}
      </Text>
    </HabitGlassCard>
  )
}

const styles = StyleSheet.create({
  card: {
    padding: 20,
    marginBottom: 20,
  },
  cardPro: {
    borderColor: PraaniTheme.primary,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: HabitTheme.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarPro: {
    backgroundColor: PraaniTheme.primaryLight,
  },
  avatarText: {
    fontFamily: HomeFonts.bold,
    fontSize: 18,
    color: HabitTheme.text,
  },
  headerText: { flex: 1 },
  name: {
    fontFamily: HomeFonts.bold,
    fontSize: 18,
    color: HabitTheme.text,
  },
  phone: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HabitTheme.textSecondary,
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
  badgeFree: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderColor: HabitTheme.cardBorder,
  },
  badgeText: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 0.3,
  },
  badgeTextPro: { color: PraaniTheme.primary },
  badgeTextFree: { color: HabitTheme.textMuted },
  statusLine: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: HabitTheme.textMuted,
    marginTop: 14,
  },
  muted: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HabitTheme.textMuted,
  },
  warn: {
    color: PraaniTheme.sub,
    fontSize: 13,
    marginTop: 10,
  },
})
