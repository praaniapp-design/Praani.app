import React, { useEffect, useState } from 'react'
import { Alert, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { HabitGlassCard } from '../habits/HabitGlassCard'
import { HabitTheme } from '../../constants/HabitTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { useAppDispatch } from '../../hooks/useAppDispatch'
import { useEntitlements } from '../../hooks/useEntitlements'
import { setDisplayName } from '../../redux/billingSlice'
import { pushProfileFields } from '../../services/sync/userStateSync'

/** Shown on Profile while membership billing is not live yet. */
export function ProfilePreviewCard(): React.ReactElement {
  const dispatch = useAppDispatch()
  const { displayName } = useEntitlements()
  const [nameInput, setNameInput] = useState('')

  useEffect(() => {
    if (displayName) {
      setNameInput(displayName)
    }
  }, [displayName])

  const onSaveDisplayName = () => {
    const n = nameInput.trim()
    dispatch(setDisplayName(n.length ? n : null))
    void pushProfileFields({ displayName: n.length ? n : null })
    Alert.alert('Saved', 'Your name is stored on this device.')
  }

  const initialsSource = displayName?.trim() || nameInput.trim()
  const initials = initialsSource ? initialsSource.slice(0, 2).toUpperCase() : '?'

  return (
    <HabitGlassCard style={styles.card} accentEdge>
      <View style={styles.headerRow}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <View style={styles.headerText}>
          <Text style={styles.status}>Early access</Text>
          <Text style={styles.memberSub}>Full studio unlocked while we are in early access.</Text>
        </View>
      </View>

      <View style={styles.previewBanner}>
        <Text style={styles.previewBannerText}>
          Membership plans are coming soon. Until then, enjoy every session.
        </Text>
      </View>

      <Text style={styles.label}>Display name</Text>
      <TextInput
        style={styles.input}
        placeholder="Optional — used in greetings"
        placeholderTextColor={HabitTheme.textMuted}
        value={nameInput}
        onChangeText={setNameInput}
        onSubmitEditing={onSaveDisplayName}
      />
      <Pressable style={styles.secondaryBtn} onPress={onSaveDisplayName} accessibilityRole="button">
        <Text style={styles.secondaryBtnText}>Save name</Text>
      </Pressable>
    </HabitGlassCard>
  )
}

const styles = StyleSheet.create({
  card: {
    padding: 20,
    marginBottom: 16,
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
    backgroundColor: HabitTheme.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: HomeFonts.bold,
    fontSize: 18,
    color: HabitTheme.text,
  },
  headerText: { flex: 1 },
  status: {
    fontFamily: HomeFonts.bold,
    fontSize: 18,
    color: HabitTheme.text,
  },
  memberSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HabitTheme.textSecondary,
    marginTop: 2,
  },
  previewBanner: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  previewBannerText: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HabitTheme.textMuted,
    lineHeight: 18,
  },
  label: {
    fontFamily: HomeFonts.bold,
    fontSize: 12,
    color: HabitTheme.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: HabitTheme.cardBorderStrong,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 12 : 10,
    fontFamily: HomeFonts.medium,
    fontSize: 16,
    color: HabitTheme.text,
    marginBottom: 8,
  },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: HabitTheme.cardBorderStrong,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  secondaryBtnText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: HabitTheme.text,
  },
})
