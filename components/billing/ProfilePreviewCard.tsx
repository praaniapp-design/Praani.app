import React, { useEffect, useState } from 'react'
import { Alert, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import AppTheme from '../../constants/AppTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { useAppDispatch } from '../../hooks/useAppDispatch'
import { useEntitlements } from '../../hooks/useEntitlements'
import { setDisplayName } from '../../redux/billingSlice'

/** Shown on Profile when subscriptions are not live yet (no Stripe). */
export function ProfilePreviewCard(): React.ReactElement {
  const dispatch = useAppDispatch()
  const { displayName } = useEntitlements()
  const [nameInput, setNameInput] = useState('')

  useEffect(() => {
    if (displayName) setNameInput(displayName)
  }, [displayName])

  const onSaveDisplayName = () => {
    const n = nameInput.trim()
    dispatch(setDisplayName(n.length ? n : null))
    Alert.alert('Saved', 'Your name is stored on this device.')
  }

  const initials = (displayName?.trim() || nameInput.trim() || 'HL').slice(0, 2).toUpperCase()

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <View style={styles.headerText}>
          <Text style={styles.status}>Preview mode</Text>
          <Text style={styles.memberSub}>
            All sessions unlocked. Membership billing is not turned on yet.
          </Text>
        </View>
      </View>

      <View style={styles.previewBanner}>
        <Text style={styles.previewBannerText}>
          Stripe is not connected. You will not see payment screens or be asked to subscribe.
        </Text>
      </View>

      <Text style={styles.label}>Your name (for greetings)</Text>
      <TextInput
        style={styles.input}
        placeholder="How should we greet you?"
        placeholderTextColor={AppTheme.hub.textMuted}
        value={nameInput}
        onChangeText={setNameInput}
        onSubmitEditing={onSaveDisplayName}
      />
      <TouchableOpacity style={styles.secondaryBtn} onPress={onSaveDisplayName}>
        <Text style={styles.secondaryBtnText}>Save name</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: AppTheme.hub.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: AppTheme.hub.borderLight,
    padding: 20,
    marginBottom: 16,
    ...AppTheme.shadows.card,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 12,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: AppTheme.hub.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: HomeFonts.bold,
    fontSize: 18,
    color: AppTheme.hub.text,
  },
  headerText: { flex: 1 },
  status: {
    fontFamily: HomeFonts.bold,
    fontSize: 18,
    color: AppTheme.hub.text,
  },
  memberSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: AppTheme.hub.textSecondary,
    marginTop: 2,
  },
  previewBanner: {
    backgroundColor: AppTheme.hub.surfaceMuted,
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  previewBannerText: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: AppTheme.hub.textSecondary,
    lineHeight: 18,
  },
  label: {
    fontFamily: HomeFonts.bold,
    fontSize: 12,
    color: AppTheme.hub.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: AppTheme.hub.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 12 : 10,
    fontFamily: HomeFonts.medium,
    fontSize: 16,
    color: AppTheme.hub.text,
    marginBottom: 8,
  },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: AppTheme.hub.border,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  secondaryBtnText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: AppTheme.hub.text,
  },
})
