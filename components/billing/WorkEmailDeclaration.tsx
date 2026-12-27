import { Pressable, StyleSheet, Text, View } from 'react-native'

import { PraaniTheme } from '../../constants/HomeStudioTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { WORK_EMAIL_DECLARATION_TEXT } from '../../services/billing/workEmailFlags'

/** Required work-email declaration (stands in for email OTP while that is off). */
export function WorkEmailDeclaration({
  checked,
  onChange,
  error,
  testID = 'work-email-declaration',
}: {
  checked: boolean
  onChange: (next: boolean) => void
  error?: string | null
  testID?: string
}) {
  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={() => onChange(!checked)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        aria-checked={checked}
        accessibilityLabel={WORK_EMAIL_DECLARATION_TEXT}
        style={styles.row}
        testID={testID}
      >
        <View style={[styles.box, checked && styles.boxOn, !!error && !checked && styles.boxErr]}>
          {checked ? <Text style={styles.tick}>✓</Text> : null}
        </View>
        <Text style={styles.text}>{WORK_EMAIL_DECLARATION_TEXT}</Text>
      </Pressable>
      {error && !checked ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { marginTop: 12 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, minHeight: 44 },
  box: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: PraaniTheme.muted,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  boxOn: { backgroundColor: PraaniTheme.primary, borderColor: PraaniTheme.primary },
  boxErr: { borderColor: '#E8A0A0' },
  tick: { color: PraaniTheme.canvas, fontSize: 14, fontFamily: HomeFonts.semiBold, lineHeight: 17 },
  text: {
    flex: 1,
    color: PraaniTheme.sub,
    fontSize: 14,
    lineHeight: 21,
    fontFamily: HomeFonts.regular,
  },
  error: {
    marginTop: 6,
    marginLeft: 34,
    color: '#E8A0A0',
    fontSize: 13,
    fontFamily: HomeFonts.regular,
  },
})
