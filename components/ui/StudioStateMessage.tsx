import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { Button } from './Button'

type Props = {
  title: string
  body?: string
  actionLabel?: string
  onAction?: () => void
}

/** Shared empty / error block for hub screens. */
export function StudioStateMessage({
  title,
  body,
  actionLabel,
  onAction,
}: Props): React.ReactElement {
  return (
    <View style={styles.wrap} accessibilityRole="summary">
      <Text style={styles.title}>{title}</Text>
      {body ? <Text style={styles.body}>{body}</Text> : null}
      {actionLabel && onAction ? (
        <Button label={actionLabel} onPress={onAction} variant="secondary" style={styles.btn} />
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    paddingVertical: 28,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  title: {
    fontFamily: HomeFonts.semiBold,
    fontSize: PraaniTheme.type.heading.fontSize,
    lineHeight: PraaniTheme.type.heading.lineHeight,
    color: PraaniTheme.ink,
    textAlign: 'center',
  },
  body: {
    marginTop: 8,
    fontFamily: HomeFonts.regular,
    fontSize: PraaniTheme.type.body.fontSize,
    lineHeight: PraaniTheme.type.body.lineHeight,
    color: PraaniTheme.ink,
    textAlign: 'center',
    maxWidth: 320,
    opacity: 0.72,
  },
  btn: { marginTop: 16, minWidth: 160 },
})
