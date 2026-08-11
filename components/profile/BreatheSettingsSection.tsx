import React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { HabitGlassCard } from '../habits/HabitGlassCard'
import { HabitTheme } from '../../constants/HabitTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { useBreatheSettings } from '../../hooks/useBreatheSettings'

type ToggleRowProps = {
  title: string
  subtitle: string
  enabled: boolean
  onToggle: () => void
  isLast?: boolean
}

function ToggleRow({ title, subtitle, enabled, onToggle, isLast }: ToggleRowProps) {
  return (
    <Pressable
      style={[styles.toggleRow, isLast && styles.rowLast]}
      onPress={onToggle}
      accessibilityRole="switch"
      accessibilityState={{ checked: enabled }}
    >
      <View style={styles.toggleText}>
        <Text style={styles.toggleTitle}>{title}</Text>
        <Text style={styles.toggleSubtitle}>{subtitle}</Text>
      </View>
      <View style={[styles.pill, enabled && styles.pillOn]}>
        <Text style={[styles.pillText, enabled && styles.pillTextOn]}>
          {enabled ? 'On' : 'Off'}
        </Text>
      </View>
    </Pressable>
  )
}

export const BreatheSettingsSection: React.FC = () => {
  const { settings, setVibrationEnabled, setShowSessionCountdown } = useBreatheSettings()

  return (
    <>
      <Text style={styles.sectionLabel}>Breathe</Text>
      <HabitGlassCard style={styles.card}>
        <ToggleRow
          title="Phase vibration"
          subtitle="Short pulse when each phase starts"
          enabled={settings.vibrationEnabled}
          onToggle={() => void setVibrationEnabled(!settings.vibrationEnabled)}
        />
        <ToggleRow
          title="Session countdown"
          subtitle="Relax · 3-2-1 before breathing starts"
          enabled={settings.showSessionCountdown}
          onToggle={() => void setShowSessionCountdown(!settings.showSessionCountdown)}
          isLast
        />
      </HabitGlassCard>
    </>
  )
}

const styles = StyleSheet.create({
  sectionLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 12,
    letterSpacing: 0.5,
    color: HabitTheme.textMuted,
    textTransform: 'uppercase',
    marginBottom: 12,
    marginTop: 4,
  },
  card: {
    paddingHorizontal: 4,
    paddingVertical: 4,
    marginBottom: 18,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: HabitTheme.hairline,
  },
  rowLast: { borderBottomWidth: 0 },
  toggleText: { flex: 1, paddingRight: 12 },
  toggleTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: HabitTheme.text,
  },
  toggleSubtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: HabitTheme.textMuted,
    marginTop: 2,
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1,
    borderColor: HabitTheme.cardBorder,
    minWidth: 48,
    alignItems: 'center',
  },
  pillOn: {
    backgroundColor: HabitTheme.accentSoft,
    borderColor: HabitTheme.accent,
  },
  pillText: {
    fontFamily: HomeFonts.bold,
    fontSize: 12,
    color: HabitTheme.textMuted,
  },
  pillTextOn: { color: HabitTheme.accent },
})
