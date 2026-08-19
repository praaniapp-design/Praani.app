import React from 'react'
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native'
import { HabitTheme } from '../../constants/HabitTheme'
import { HomeFonts } from '../../constants/HomeTypography'

type Props = {
  visible: boolean
  title: string
  message: string
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  onConfirm,
  onCancel,
}: Props): React.ReactElement {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onCancel} />
        <View style={styles.card}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          <View style={styles.row}>
            <Pressable style={styles.cancelBtn} onPress={onCancel}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
            <Pressable style={styles.confirmBtn} onPress={onConfirm}>
              <Text style={styles.confirmText}>{confirmLabel}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.62)',
    justifyContent: 'center',
    padding: 28,
  },
  card: {
    backgroundColor: HabitTheme.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: HabitTheme.cardBorder,
    padding: 20,
    gap: 10,
    zIndex: 1,
  },
  title: {
    fontFamily: HomeFonts.bold,
    fontSize: 18,
    color: HabitTheme.text,
  },
  message: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: HabitTheme.textMuted,
  },
  row: { flexDirection: 'row', gap: 10, marginTop: 8 },
  cancelBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: HabitTheme.cardBorderStrong,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  cancelText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: HabitTheme.text,
  },
  confirmBtn: {
    flex: 1,
    backgroundColor: 'rgba(244,178,62,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(244,178,62,0.45)',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  confirmText: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    color: HabitTheme.accent,
  },
})
