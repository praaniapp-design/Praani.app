import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import {
  BREATHE_DEFAULT_SESSION_SEC,
  BREATHE_DURATION_OPTIONS_SEC,
  formatBreatheDuration,
} from '../../data/breathingTechniques'
import YogaTheme from '../../constants/YogaTheme'
import { NumericFonts } from '../../constants/HomeTypography'

type Props = {
  valueSec: number
  onChange: (sec: number) => void
  disabled?: boolean
  lightTheme?: boolean
  /** Which duration shows the "usual" hint (technique default). */
  usualDurationSec?: number
}

export const BreatheDurationPicker: React.FC<Props> = ({
  valueSec,
  onChange,
  disabled = false,
  lightTheme = true,
  usualDurationSec = BREATHE_DEFAULT_SESSION_SEC,
}) => (
  <View style={styles.row}>
    {BREATHE_DURATION_OPTIONS_SEC.map((sec) => {
      const selected = valueSec === sec
      const isDefault = sec === usualDurationSec
      return (
        <TouchableOpacity
          key={sec}
          disabled={disabled}
          onPress={() => onChange(sec)}
          style={[
            styles.chip,
            lightTheme ? styles.chipLight : styles.chipDark,
            selected && (lightTheme ? styles.chipSelectedLight : styles.chipSelectedDark),
            disabled && styles.chipDisabled,
          ]}
          accessibilityLabel={`${formatBreatheDuration(sec)} session`}
          accessibilityState={{ selected }}
        >
          <Text
            style={[
              styles.chipText,
              lightTheme ? styles.chipTextLight : styles.chipTextDark,
              selected && (lightTheme ? styles.chipTextSelected : styles.chipTextSelectedDark),
            ]}
          >
            {formatBreatheDuration(sec)}
          </Text>
          {isDefault && !selected ? (
            <Text style={[styles.defaultHint, lightTheme && styles.defaultHintLight]}>usual</Text>
          ) : null}
        </TouchableOpacity>
      )
    })}
  </View>
)

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: YogaTheme.spacing.md,
  },
  chip: {
    minWidth: 64,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: YogaTheme.radius.pill,
    borderWidth: 1,
    alignItems: 'center',
  },
  chipLight: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderColor: 'rgba(255,255,255,0.28)',
  },
  chipDark: {
    backgroundColor: YogaTheme.surface,
    borderColor: YogaTheme.border,
  },
  chipSelectedLight: {
    backgroundColor: 'rgba(255,255,255,0.28)',
    borderColor: '#fff',
  },
  chipSelectedDark: {
    backgroundColor: '#F0EEFF',
    borderColor: '#4ADE80',
  },
  chipDisabled: { opacity: 0.45 },
  chipText: {
    fontFamily: NumericFonts.bold,
    fontSize: 14,
  },
  chipTextLight: { color: 'rgba(255,255,255,0.85)' },
  chipTextDark: { color: YogaTheme.text },
  chipTextSelected: { color: '#fff' },
  chipTextSelectedDark: { color: '#4ADE80' },
  defaultHint: {
    fontSize: 9,
    color: YogaTheme.textMuted,
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  defaultHintLight: { color: 'rgba(255,255,255,0.55)' },
})
