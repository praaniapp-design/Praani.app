import React from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { ProductCopy } from '../../constants/ProductCopy'
import { useAppDispatch } from '../../hooks/useAppDispatch'
import { dismissHomeStrip } from '../../redux/membershipPromptSlice'
import { openMembershipScreen } from '../../services/billing/membershipNav'
import { Icon } from '../ui/Icon'

const P = ProductCopy.paywall

/** Quiet membership line under Daily Flow. Home decides when a guest sees it. */
export function MembershipGuestStrip(): React.ReactElement {
  const dispatch = useAppDispatch()

  return (
    <View style={styles.wrap}>
      <Pressable
        style={styles.row}
        onPress={() => openMembershipScreen()}
        accessibilityRole="button"
        accessibilityLabel={P.homeStripCta}
      >
        <Text style={styles.copy}>{P.homeStrip}</Text>
        <Text style={styles.cta}>{P.homeStripCta}</Text>
      </Pressable>
      <Pressable
        onPress={() => dispatch(dismissHomeStrip())}
        hitSlop={10}
        accessibilityLabel="Dismiss"
        style={styles.close}
      >
        <Icon name="close" size={16} color={PraaniTheme.muted} />
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: PraaniTheme.spacing.md,
    marginBottom: PraaniTheme.spacing.sm,
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(46, 94, 78, 0.16)',
    backgroundColor: 'rgba(238,243,238,0.06)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: PraaniTheme.spacing.md,
    paddingRight: 4,
    ...Platform.select({
      web: {
        boxShadow:
          '0 0 0 1px rgba(220,235,225,0.04), 0 12px 28px -22px rgba(220,235,225,0.28), inset 0 1px 0 rgba(255,255,255,0.5)',
      },
      ios: {
        shadowColor: '#EEF3EE',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.06,
        shadowRadius: 14,
      },
      android: { elevation: 1 },
      default: {},
    }),
  },
  row: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    minHeight: 44,
    paddingVertical: 12,
  },
  copy: {
    flex: 1,
    fontFamily: HomeFonts.medium,
    fontSize: PraaniTheme.type.label.fontSize,
    color: PraaniTheme.ink,
  },
  cta: {
    fontFamily: HomeFonts.semiBold,
    fontSize: PraaniTheme.type.label.fontSize,
    color: PraaniTheme.primary,
  },
  close: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
