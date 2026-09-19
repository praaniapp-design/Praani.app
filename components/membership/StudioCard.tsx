import React from 'react'
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native'
import { Icon } from '../ui/Icon'
import type { IconName } from '../ui/Icon'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'
import { HomeFonts } from '../../constants/HomeTypography'

type Props = {
  children: React.ReactNode
  /** Inner padding for form-style content (OTP, etc.). */
  padded?: boolean
  style?: StyleProp<ViewStyle>
}

export function StudioCard({ children, padded = false, style }: Props): React.ReactElement {
  return <View style={[styles.card, padded && styles.cardPadded, style]}>{children}</View>
}

type RowProps = {
  icon: IconName
  title: string
  onPress: () => void
  disabled?: boolean
}

export function StudioActionRow({ icon, title, onPress, disabled }: RowProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.row,
        pressed && !disabled && styles.rowPressed,
        disabled && styles.rowDisabled,
      ]}
      onPress={disabled ? undefined : onPress}
      accessibilityRole="button"
    >
      <View style={styles.rowIcon}>
        <Icon name={icon} size={18} color={PraaniTheme.primary} />
      </View>
      <Text style={styles.rowTitle}>{title}</Text>
      <Icon name="chevron-forward" size={16} color={PraaniTheme.sub} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: PraaniTheme.card,
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: PraaniTheme.border,
    overflow: 'hidden',
    marginBottom: 16,
    ...PraaniTheme.shadowCard,
  },
  cardPadded: {
    paddingHorizontal: 18,
    paddingVertical: 20,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: PraaniTheme.border,
  },
  rowPressed: { backgroundColor: HomeStudioTheme.canvas },
  rowDisabled: { opacity: 0.5 },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: PraaniTheme.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: {
    flex: 1,
    fontFamily: HomeFonts.semiBold,
    fontSize: 16,
    color: PraaniTheme.ink,
  },
})
