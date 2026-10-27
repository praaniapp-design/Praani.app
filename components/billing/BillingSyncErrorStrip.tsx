import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { useAppSelector } from '../../hooks/useAppSelector'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { ProductCopy } from '../../constants/ProductCopy'

/** Shows billing sync failures on Home without blocking the studio. */
export function BillingSyncErrorStrip(): React.ReactElement | null {
  const error = useAppSelector((s) => s.billing.lastSyncError)
  const bootstrapComplete = useAppSelector((s) => s.billing.bootstrapComplete)
  // A guest has no plan to refresh, so a failed sync is only worth showing to a signed-in member.
  const signedIn = useAppSelector((s) => !!s.billing.username || !!s.billing.isPro)
  if (!bootstrapComplete || !error || !signedIn) {
    return null
  }
  return (
    <View style={styles.strip} accessibilityRole="alert">
      <Text style={styles.text}>{ProductCopy.profile.syncError}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  strip: {
    marginHorizontal: 20,
    marginBottom: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: PraaniTheme.dangerSoft ?? 'rgba(242, 160, 151, 0.12)',
  },
  text: {
    fontFamily: HomeFonts.regular,
    fontSize: 14,
    lineHeight: 18,
    color: PraaniTheme.danger ?? '#F2A097',
  },
})
