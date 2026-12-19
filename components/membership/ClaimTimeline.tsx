import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { buildClaimTimeline, type ClaimTimestamps } from '../../services/billing/claimRules'

function shortDate(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
}

/** Vertical, data-driven order timeline: Confirmed / Packed / Shipped / Delivered. */
export function ClaimTimeline({
  status,
  at,
}: {
  status: string
  at?: ClaimTimestamps
}): React.ReactElement {
  const steps = buildClaimTimeline(status, at)
  const summary = steps
    .map(
      (s) =>
        `${s.label}: ${
          s.state === 'done' ? 'done' : s.state === 'current' ? 'in progress' : 'upcoming'
        }`
    )
    .join(', ')
  return (
    <View style={styles.card} accessible accessibilityLabel={`Order status. ${summary}`}>
      {steps.map((s, i) => (
        <View key={s.key} style={styles.row}>
          <View style={styles.rail}>
            <View
              style={[
                styles.dot,
                s.state === 'done' && styles.dotDone,
                s.state === 'current' && styles.dotCurrent,
              ]}
            >
              {s.state === 'done' ? <Text style={styles.check}>✓</Text> : null}
            </View>
            {i < steps.length - 1 ? (
              <View style={[styles.line, s.state === 'done' && styles.lineDone]} />
            ) : null}
          </View>
          <View style={styles.copy}>
            <Text style={[styles.label, s.state === 'upcoming' && styles.labelDim]}>{s.label}</Text>
            {s.at ? <Text style={styles.date}>{shortDate(s.at)}</Text> : null}
          </View>
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    alignSelf: 'stretch',
    backgroundColor: PraaniTheme.card,
    borderRadius: PraaniTheme.radius.card,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    paddingHorizontal: 20,
    paddingVertical: 18,
    marginVertical: 8,
  },
  row: { flexDirection: 'row', minHeight: 48 },
  rail: { width: 28, alignItems: 'center' },
  dot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: PraaniTheme.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotDone: { backgroundColor: PraaniTheme.primary, borderColor: PraaniTheme.primary },
  dotCurrent: { borderColor: PraaniTheme.primary },
  check: { color: PraaniTheme.canvas, fontSize: 12, fontFamily: HomeFonts.semiBold },
  line: { flex: 1, width: 2, backgroundColor: PraaniTheme.border, marginVertical: 2 },
  lineDone: { backgroundColor: PraaniTheme.primary },
  copy: { flex: 1, paddingLeft: 12, paddingBottom: 14 },
  label: { fontFamily: HomeFonts.semiBold, fontSize: 15, color: PraaniTheme.ink },
  labelDim: { color: PraaniTheme.muted, fontFamily: HomeFonts.regular },
  date: { fontFamily: HomeFonts.regular, fontSize: 13, color: PraaniTheme.sub, marginTop: 2 },
})
