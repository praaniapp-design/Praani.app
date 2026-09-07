import React from 'react'
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { Button } from './Button'

type Props = {
  visible: boolean
  title: string
  message: string
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
  destructive?: boolean
  cancelLabel?: string
}

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  onConfirm,
  onCancel,
  destructive = false,
  cancelLabel = 'Cancel',
}: Props): React.ReactElement {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onCancel} />
        <View style={styles.card}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          <View style={styles.row}>
            <Button
              label={cancelLabel}
              onPress={onCancel}
              variant="secondary"
              size="md"
              fullWidth
              style={styles.half}
            />
            <Button
              label={confirmLabel}
              onPress={onConfirm}
              variant={destructive ? 'destructive' : 'primary'}
              size="md"
              fullWidth
              style={styles.half}
            />
          </View>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(26, 43, 37, 0.45)',
    justifyContent: 'center',
    padding: PraaniTheme.spacing.xxl,
  },
  card: {
    backgroundColor: PraaniTheme.card,
    borderRadius: PraaniTheme.radius.card,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    padding: PraaniTheme.spacing.xl,
    gap: PraaniTheme.spacing.sm,
    zIndex: 1,
    ...PraaniTheme.shadowCard,
  },
  title: {
    fontFamily: HomeFonts.bold,
    fontSize: PraaniTheme.type.heading.fontSize,
    lineHeight: PraaniTheme.type.heading.lineHeight,
    color: PraaniTheme.ink,
  },
  message: {
    fontFamily: HomeFonts.medium,
    fontSize: PraaniTheme.type.body.fontSize,
    lineHeight: PraaniTheme.type.body.lineHeight,
    color: PraaniTheme.sub,
  },
  row: { flexDirection: 'row', gap: PraaniTheme.spacing.sm, marginTop: PraaniTheme.spacing.sm },
  half: { flex: 1 },
})
