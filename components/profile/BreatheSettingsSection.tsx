import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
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
    <TouchableOpacity
      style={[styles.toggleRow, isLast && styles.rowLast]}
      onPress={onToggle}
      activeOpacity={0.7}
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
    </TouchableOpacity>
  )
}

export const BreatheSettingsSection: React.FC = () => {
  const { settings, setVibrationEnabled, setShowSessionCountdown } = useBreatheSettings()

  return (
    <>
      <Text style={styles.sectionLabel}>Breathe</Text>
      <View style={styles.card}>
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
      </View>
    </>
  )
}

const styles = StyleSheet.create({
  sectionLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    color: '#8A8FA3',
    textTransform: 'uppercase',
    letterSpacing: 1.4,
    marginBottom: 8,
    marginTop: 4,
  },
  card: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    marginBottom: 20,
    overflow: 'hidden',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.12)',
  },
  rowLast: { borderBottomWidth: 0 },
  toggleText: { flex: 1, paddingRight: 12 },
  toggleTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 15,
    color: '#FFFFFF',
  },
  toggleSubtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: '#A1A1B5',
    marginTop: 2,
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    minWidth: 48,
    alignItems: 'center',
  },
  pillOn: {
    backgroundColor: 'rgba(92,225,230,0.14)',
    borderColor: '#5CE1E6',
  },
  pillText: {
    fontFamily: HomeFonts.bold,
    fontSize: 12,
    color: '#8A8FA3',
  },
  pillTextOn: { color: '#5CE1E6' },
})
