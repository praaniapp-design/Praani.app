import React, { useEffect, useRef, useState } from 'react'
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { ProductCopy } from '../../constants/ProductCopy'
import { useAppDispatch } from '../../hooks/useAppDispatch'
import { useAppSelector } from '../../hooks/useAppSelector'
import { useEntitlements } from '../../hooks/useEntitlements'
import { selectPhoneTrust } from '../../services/billing/phoneTrust'
import { setDisplayName, setUsername } from '../../redux/billingSlice'
import { refreshBillingEntitlements } from '../../services/billing/runBillingSync'
import {
  formatIndianMobile,
  isValidIndianMobile,
  normalizeIndianMobile,
} from '../../services/billing/indianPhone'
import { getSupabase } from '../../services/billing/supabase'
import { updateMemberName } from '../../services/billing/memberAuth'
import { openOtpVerifyScreen } from '../../services/billing/membershipNav'

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase()
  }
  return name.trim().slice(0, 2).toUpperCase() || '?'
}

type Props = {
  onJoinPress?: () => void
  /** Opens OTP verify for an unverified (or newly entered) mobile. */
  onVerifyMobilePress?: () => void
}

/** Page identity header — not a card. */
export function ProfileIdentityCard({
  onJoinPress: _onJoinPress,
  onVerifyMobilePress,
}: Props): React.ReactElement {
  const dispatch = useAppDispatch()
  const { isConfigured, isPro, username, displayName, lastSyncError, bootstrapComplete } =
    useEntitlements()
  const phoneTrust = useAppSelector(selectPhoneTrust)

  const phoneDigits = phoneTrust.verifiedPhone || normalizeIndianMobile(username || '')
  const hasPhone = isValidIndianMobile(phoneDigits)
  const isMobileVerified =
    phoneTrust.isTrustedOnThisInstall && phoneTrust.verifiedPhone === phoneDigits

  /** Add-mobile only — never a bypass for unverified numbers already on file. */
  const [addingMobile, setAddingMobile] = useState(false)
  const [draft, setDraft] = useState('')
  const [mobileError, setMobileError] = useState<string | null>(null)

  /** Inline name edit state */
  const [editingName, setEditingName] = useState(false)
  const [nameDraft, setNameDraft] = useState('')
  const [nameSaving, setNameSaving] = useState(false)

  /** Auto-sync: pull full_name from Supabase once on mount for Pro users missing a name */
  const syncedRef = useRef(false)
  useEffect(() => {
    if (syncedRef.current || !bootstrapComplete || !isConfigured || !isPro || displayName) {
      return
    }
    syncedRef.current = true
    void refreshBillingEntitlements(dispatch)
  }, [bootstrapComplete, isConfigured, isPro, displayName, dispatch])

  useEffect(() => {
    if (!addingMobile) {
      setDraft('')
      setMobileError(null)
    }
  }, [addingMobile])

  const startEditName = (currentName: string) => {
    setNameDraft(currentName === 'Member' || currentName === 'Guest' ? '' : currentName)
    setEditingName(true)
  }

  const saveNameEdit = async () => {
    const next = nameDraft.trim()
    if (!next || next === displayName) {
      setEditingName(false)
      return
    }
    setNameSaving(true)
    dispatch(setDisplayName(next))
    try {
      const supabase = getSupabase()
      if (supabase && isPro) {
        await updateMemberName(supabase, next)
      }
    } catch {
      // non-fatal — Redux already updated locally
    } finally {
      setNameSaving(false)
      setEditingName(false)
    }
  }

  const cancelNameEdit = () => {
    setEditingName(false)
    setNameDraft('')
  }

  if (isConfigured && !bootstrapComplete) {
    return (
      <View style={styles.wrap}>
        <Text style={styles.muted}>Loading…</Text>
      </View>
    )
  }

  const name = displayName?.trim() || (username || isPro ? 'Member' : 'Guest')
  const showInitials = name !== 'Guest'
  const P = ProductCopy.profile

  const startVerifyWithDraft = () => {
    const next = normalizeIndianMobile(draft)
    if (!isValidIndianMobile(next)) {
      setMobileError(P.mobileInvalid)
      return
    }
    setMobileError(null)
    dispatch(setUsername(next))
    setAddingMobile(false)
    // Open central OTP screen — handles signup + session creation
    const opened = openOtpVerifyScreen({ phone: next, reason: 'signup' })
    if (!opened) {
      // Fallback if nav not yet registered
      onVerifyMobilePress?.()
    }
  }

  const goToVerifyExisting = () => {
    const opened = openOtpVerifyScreen({ phone: phoneDigits || undefined, reason: 'signin' })
    if (!opened) {
      onVerifyMobilePress?.()
    }
  }

  return (
    <View style={styles.identityCard}>
      <View style={styles.row}>
        {showInitials ? (
          <View style={[styles.avatar, isPro && styles.avatarPro]}>
            <Text style={styles.avatarText}>{initialsFromName(name)}</Text>
          </View>
        ) : null}
        <View style={styles.textCol}>
          {editingName ? (
            <View style={styles.nameEditBlock}>
              <TextInput
                style={styles.nameInput}
                value={nameDraft}
                onChangeText={setNameDraft}
                placeholder="Your name"
                placeholderTextColor={PraaniTheme.muted}
                autoCapitalize="words"
                autoFocus
                editable={!nameSaving}
              />
              <View style={styles.editActions}>
                <Pressable
                  onPress={() => {
                    void saveNameEdit()
                  }}
                  accessibilityRole="button"
                  disabled={nameSaving}
                >
                  <Text style={styles.editLink}>{nameSaving ? 'Saving…' : 'Save'}</Text>
                </Pressable>
                <Pressable
                  onPress={cancelNameEdit}
                  accessibilityRole="button"
                  disabled={nameSaving}
                >
                  <Text style={styles.editMuted}>Cancel</Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <View style={styles.nameRow}>
              <Text style={styles.name}>{name}</Text>
              <Pressable
                onPress={() => startEditName(name)}
                accessibilityRole="button"
                style={styles.editNameBtn}
              >
                <Text style={styles.editLink}>Edit</Text>
              </Pressable>
            </View>
          )}

          {addingMobile ? (
            <View style={styles.editBlock}>
              <View style={styles.phoneRow}>
                <Text style={styles.prefix}>+91</Text>
                <TextInput
                  style={styles.phoneInput}
                  value={draft}
                  onChangeText={(t) => {
                    setDraft(t.replace(/\D/g, '').slice(0, 10))
                    setMobileError(null)
                  }}
                  keyboardType="number-pad"
                  maxLength={10}
                  placeholder="10-digit number"
                  placeholderTextColor={PraaniTheme.muted}
                  autoFocus
                />
              </View>
              {mobileError ? <Text style={styles.mobileErr}>{mobileError}</Text> : null}
              <View style={styles.editActions}>
                <Pressable onPress={startVerifyWithDraft} accessibilityRole="button">
                  <Text style={styles.editLink}>{P.mobileVerifyCta}</Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    setAddingMobile(false)
                    setDraft('')
                    setMobileError(null)
                  }}
                  accessibilityRole="button"
                >
                  <Text style={styles.editMuted}>{P.mobileCancel}</Text>
                </Pressable>
              </View>
            </View>
          ) : hasPhone ? (
            <View style={styles.mobileBlock}>
              <Text style={styles.mobileLabel}>
                {isMobileVerified ? P.verifiedMobile : P.mobileLabel}
              </Text>
              <View style={styles.mobileValueRow}>
                <Text style={styles.meta}>{formatIndianMobile(phoneDigits)}</Text>
                {isMobileVerified ? (
                  <View style={styles.verifiedBadge}>
                    <Text style={styles.verifiedBadgeText}>✓ Verified</Text>
                  </View>
                ) : null}
              </View>
              {!isMobileVerified ? (
                <Pressable
                  style={styles.verifyPillButton}
                  onPress={goToVerifyExisting}
                  accessibilityRole="button"
                >
                  <Text style={styles.verifyPillButtonText}>Verify Mobile</Text>
                </Pressable>
              ) : null}
            </View>
          ) : (
            <View style={styles.mobileBlock}>
              {onVerifyMobilePress ? (
                <Pressable onPress={() => setAddingMobile(true)} accessibilityRole="button">
                  <Text style={styles.editLink}>{P.mobileAdd}</Text>
                </Pressable>
              ) : null}
            </View>
          )}
        </View>
        <View style={[styles.badge, isPro ? styles.badgePro : styles.badgeGuest]}>
          <Text style={[styles.badgeText, isPro ? styles.badgeTextPro : styles.badgeTextGuest]}>
            {isPro ? P.memberBadge : P.guestBadge}
          </Text>
        </View>
      </View>
      {lastSyncError ? <Text style={styles.warn}>{P.syncError}</Text> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  identityCard: {
    backgroundColor: PraaniTheme.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    padding: 16,
    marginBottom: PraaniTheme.spacing.xl,
    ...PraaniTheme.shadowCard,
  },
  wrap: {
    marginBottom: PraaniTheme.spacing.xl,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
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
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  nameEditBlock: { gap: 8, marginBottom: 4 },
  nameInput: {
    fontFamily: HomeFonts.regular,
    fontSize: 16,
    color: PraaniTheme.ink,
    backgroundColor: PraaniTheme.primaryLight,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  editNameBtn: { paddingVertical: 2 },
  name: {
    fontFamily: DisplayFonts.bold,
    fontSize: PraaniTheme.type.heading.fontSize,
    lineHeight: PraaniTheme.type.heading.lineHeight,
    color: PraaniTheme.ink,
    letterSpacing: -0.2,
  },
  mobileBlock: { gap: 4, marginTop: 4 },
  mobileLabel: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    color: PraaniTheme.muted,
  },
  mobileValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexWrap: 'wrap',
  },
  meta: {
    fontFamily: HomeFonts.medium,
    fontSize: PraaniTheme.type.label.fontSize,
    lineHeight: PraaniTheme.type.label.lineHeight,
    color: PraaniTheme.sub,
  },
  verifiedBadge: {
    backgroundColor: PraaniTheme.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  verifiedBadgeText: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    color: PraaniTheme.primary,
  },
  verifyPillButton: {
    alignSelf: 'flex-start',
    backgroundColor: PraaniTheme.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    marginTop: 6,
  },
  verifyPillButtonText: {
    fontFamily: HomeFonts.bold,
    fontSize: 12,
    color: '#FFFFFF',
  },
  unverifiedHint: {
    fontFamily: HomeFonts.regular,
    fontSize: 12,
    color: PraaniTheme.muted,
    marginTop: 2,
  },
  verifyCta: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: PraaniTheme.primary,
    marginTop: 4,
  },
  editBlock: { marginTop: 4, gap: 8 },
  phoneRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  prefix: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: PraaniTheme.ink,
    paddingHorizontal: 10,
    paddingVertical: 10,
    backgroundColor: PraaniTheme.primaryLight,
    borderRadius: 10,
    overflow: 'hidden',
  },
  phoneInput: {
    flex: 1,
    fontFamily: HomeFonts.regular,
    fontSize: 16,
    color: PraaniTheme.ink,
    backgroundColor: PraaniTheme.primaryLight,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  editActions: { flexDirection: 'row', gap: 16 },
  editLink: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: PraaniTheme.primary,
  },
  editMuted: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: PraaniTheme.muted,
  },
  mobileErr: {
    fontFamily: HomeFonts.regular,
    fontSize: 12,
    color: PraaniTheme.danger,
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
    marginTop: 4,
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
