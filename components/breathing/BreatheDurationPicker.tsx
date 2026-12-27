import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import {
  BREATHE_DEFAULT_SESSION_SEC,
  BREATHE_DURATION_OPTIONS_SEC,
  formatBreatheDuration,
} from '../../data/breathingTechniques'
import { NumericFonts } from '../../constants/HomeTypography'
import BreatheTheme from '../../constants/BreatheTheme'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'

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
          aria-pressed={selected}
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
    paddingHorizontal: PraaniTheme.spacing.md,
  },
  chip: {
    minWidth: 64,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: BreatheTheme.radius.pill,
    borderWidth: 1,
    alignItems: 'center',
  },
  chipLight: {
    backgroundColor: BreatheTheme.surface,
    borderColor: BreatheTheme.borderLight,
  },
  chipDark: {
    backgroundColor: BreatheTheme.surface,
    borderColor: BreatheTheme.borderLight,
  },
  chipSelectedLight: {
    backgroundColor: BreatheTheme.accentSoft,
    borderColor: HomeStudioTheme.accentLine,
  },
  chipSelectedDark: {
    backgroundColor: BreatheTheme.accentSoft,
    borderColor: HomeStudioTheme.accentLine,
  },
  chipDisabled: { opacity: 0.45 },
  chipText: {
    fontFamily: NumericFonts.bold,
    fontSize: 14,
  },
  chipTextLight: { color: BreatheTheme.text },
  chipTextDark: { color: BreatheTheme.text },
  chipTextSelected: { color: BreatheTheme.accent },
  chipTextSelectedDark: { color: BreatheTheme.accent },
  defaultHint: {
    fontSize: 11,
    color: BreatheTheme.textMuted,
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  defaultHintLight: { color: BreatheTheme.textMuted },
})
