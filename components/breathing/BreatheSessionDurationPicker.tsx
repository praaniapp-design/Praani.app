import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { BREATHE_DURATION_OPTIONS_SEC, formatBreatheDuration } from '../../data/breathingTechniques'
import { HomeFonts } from '../../constants/HomeTypography'
import { BreatheSessionTheme } from '../../constants/BreatheSessionTheme'
import { PraaniTheme } from '../../constants/HomeStudioTheme'

type Props = {
  valueSec: number
  onChange: (sec: number) => void
  disabled?: boolean
  defaultDurationSec: number
  /** Smaller pills for floating session HUD */
  compact?: boolean
}

export const BreatheSessionDurationPicker: React.FC<Props> = ({
  valueSec,
  onChange,
  disabled = false,
  compact = false,
}) => (
  <View style={[styles.wrap, compact && styles.wrapCompact, disabled && styles.wrapDisabled]}>
    {BREATHE_DURATION_OPTIONS_SEC.map((sec) => {
      const selected = valueSec === sec
      return (
        <TouchableOpacity
          key={sec}
          disabled={disabled}
          onPress={() => onChange(sec)}
          style={[
            styles.segment,
            compact && styles.segmentCompact,
            selected && styles.segmentSelected,
            compact && selected && styles.segmentSelectedCompact,
          ]}
          accessibilityRole="button"
          accessibilityState={{ selected }}
          aria-pressed={selected}
        >
          <Text
            style={[
              styles.segmentText,
              compact && styles.segmentTextCompact,
              selected && styles.segmentTextSelected,
            ]}
          >
            {formatBreatheDuration(sec)}
          </Text>
        </TouchableOpacity>
      )
    })}
    {disabled && !compact ? <Text style={styles.hint}>Pause to change length</Text> : null}
  </View>
)

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    flexWrap: 'wrap',
    width: '100%',
  },
  wrapCompact: {
    gap: 6,
  },
  wrapDisabled: {
    opacity: 0.4,
  },
  segment: {
    minHeight: 44,
    justifyContent: 'center',
    paddingVertical: 7,
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: BreatheSessionTheme.chipBorder,
    backgroundColor: BreatheSessionTheme.chipBg,
  },
  segmentCompact: {
    minHeight: 44,
    justifyContent: 'center',
    paddingVertical: 4,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: BreatheSessionTheme.dockBorder,
    backgroundColor: BreatheSessionTheme.dockBg,
  },
  segmentSelected: {
    backgroundColor: BreatheSessionTheme.chipSelectedBg,
    borderColor: BreatheSessionTheme.glass,
  },
  segmentSelectedCompact: {
    backgroundColor: BreatheSessionTheme.chipSelectedBg,
  },
  segmentText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: BreatheSessionTheme.chipText,
  },
  segmentTextCompact: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
  },
  segmentTextSelected: {
    fontFamily: HomeFonts.bold,
    color: BreatheSessionTheme.chipSelectedText,
  },
  hint: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.sub,
    width: '100%',
    textAlign: 'center',
    marginTop: 6,
  },
})
