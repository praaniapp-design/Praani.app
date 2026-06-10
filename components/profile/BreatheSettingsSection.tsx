import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import type { GuidedBreathingMode } from '../../data/breatheAudioAssets'
import { HomeFonts } from '../../constants/HomeTypography'
import YogaTheme from '../../constants/YogaTheme'
import { useBreatheSettings } from '../../hooks/useBreatheSettings'

const VOICE_OPTIONS: { id: GuidedBreathingMode; label: string; hint: string }[] = [
  { id: 'voice', label: 'Breath sounds', hint: 'Tibetan bell on inhale/exhale · spoken Hold' },
  { id: 'bell', label: 'Bells', hint: 'Chime on each phase' },
  { id: 'disabled', label: 'Off', hint: 'Visual guide only' },
]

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
  const { settings, setGuidedMode, setVibrationEnabled, setShowSessionCountdown } =
    useBreatheSettings()

  return (
    <>
      <Text style={styles.sectionLabel}>Breathe</Text>
      <View style={styles.card}>
        <View style={styles.voiceBlock}>
          <Text style={styles.voiceLabel}>Guided cues</Text>
          <Text style={styles.voiceHint}>Voice or bell at each breath phase</Text>
          <View style={styles.chipRow}>
            {VOICE_OPTIONS.map((opt) => {
              const selected = settings.guidedBreathingMode === opt.id
              return (
                <TouchableOpacity
                  key={opt.id}
                  style={[styles.chip, selected && styles.chipSelected]}
                  onPress={() => void setGuidedMode(opt.id)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              )
            })}
          </View>
        </View>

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
    fontSize: 12,
    color: YogaTheme.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 8,
    marginTop: 4,
  },
  card: {
    backgroundColor: YogaTheme.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: YogaTheme.border,
    marginBottom: 20,
    overflow: 'hidden',
  },
  voiceBlock: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: YogaTheme.border,
  },
  voiceLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 15,
    color: YogaTheme.text,
  },
  voiceHint: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: YogaTheme.textSecondary,
    marginTop: 2,
    marginBottom: 12,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: YogaTheme.appBackground,
    borderWidth: 1,
    borderColor: YogaTheme.border,
  },
  chipSelected: {
    backgroundColor: '#EDE9FE',
    borderColor: '#5B4FCF',
  },
  chipText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: YogaTheme.textSecondary,
  },
  chipTextSelected: {
    color: '#5B4FCF',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: YogaTheme.border,
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  toggleText: {
    flex: 1,
    paddingRight: 12,
  },
  toggleTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 15,
    color: YogaTheme.text,
  },
  toggleSubtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: YogaTheme.textSecondary,
    marginTop: 2,
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: YogaTheme.appBackground,
    borderWidth: 1,
    borderColor: YogaTheme.border,
    minWidth: 48,
    alignItems: 'center',
  },
  pillOn: {
    backgroundColor: '#D1FAE5',
    borderColor: '#0D9488',
  },
  pillText: {
    fontFamily: HomeFonts.bold,
    fontSize: 12,
    color: YogaTheme.textMuted,
  },
  pillTextOn: {
    color: '#0D9488',
  },
})
