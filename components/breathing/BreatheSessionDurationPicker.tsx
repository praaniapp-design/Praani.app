import React from 'react'
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { BREATHE_DURATION_OPTIONS_SEC, formatBreatheDuration } from '../../data/breathingTechniques'
import { HomeFonts } from '../../constants/HomeTypography'
import { BreatheSessionTheme } from '../../constants/BreatheSessionTheme'

type Props = {
  valueSec: number
  onChange: (sec: number) => void
  disabled?: boolean
  defaultDurationSec: number
}

export const BreatheSessionDurationPicker: React.FC<Props> = ({
  valueSec,
  onChange,
  disabled = false,
  defaultDurationSec,
}) => (
  <View style={[styles.wrap, disabled && styles.wrapDisabled]}>
    {BREATHE_DURATION_OPTIONS_SEC.map((sec) => {
      const selected = valueSec === sec
      return (
        <TouchableOpacity
          key={sec}
          disabled={disabled}
          onPress={() => onChange(sec)}
          style={[styles.segment, selected && styles.segmentSelected]}
          accessibilityRole="button"
          accessibilityState={{ selected }}
        >
          <Text style={[styles.segmentText, selected && styles.segmentTextSelected]}>
            {formatBreatheDuration(sec)}
          </Text>
        </TouchableOpacity>
      )
    })}
    {disabled ? <Text style={styles.hint}>Pause to change length</Text> : null}
  </View>
)

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  wrapDisabled: {
    opacity: 0.5,
  },
  segment: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: BreatheSessionTheme.chipBorder,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  segmentSelected: {
    backgroundColor: '#FFFFFF',
    borderColor: '#FFFFFF',
  },
  segmentText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
  },
  segmentTextSelected: {
    fontFamily: HomeFonts.bold,
    color: BreatheSessionTheme.chipSelectedText,
  },
  hint: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    color: BreatheSessionTheme.textMuted,
    width: '100%',
    textAlign: 'center',
    marginTop: 4,
  },
})
