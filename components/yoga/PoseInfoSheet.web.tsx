import React from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'

import YogaTheme from '../../constants/YogaTheme'
import { SessionHeaderButton } from './SessionHeaderButton'

type PoseInfoSheetProps = {
  visible: boolean
  title: string
  onClose: () => void
  children: React.ReactNode
}

export function PoseInfoSheet({ visible, title, onClose, children }: PoseInfoSheetProps) {
  if (!visible) {
    return null
  }

  return (
    <View style={styles.overlay} pointerEvents="box-none">
      <Pressable style={styles.modalBackdrop} onPress={onClose}>
        <View style={styles.modalPanel} onStartShouldSetResponder={() => true}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{title}</Text>
            <SessionHeaderButton
              icon="close"
              onPress={onClose}
              accessibilityLabel="Close pose details"
            />
          </View>
          <ScrollView showsVerticalScrollIndicator={false}>{children}</ScrollView>
        </View>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1000,
  },
  modalBackdrop: { flex: 1, backgroundColor: YogaTheme.overlay, justifyContent: 'flex-end' },
  modalPanel: {
    backgroundColor: YogaTheme.surface,
    borderTopLeftRadius: YogaTheme.radius.lg,
    borderTopRightRadius: YogaTheme.radius.lg,
    maxHeight: '88%',
    paddingHorizontal: YogaTheme.spacing.lg,
    paddingTop: YogaTheme.spacing.md,
    paddingBottom: 28,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalTitle: { fontSize: 20, fontWeight: '700', color: YogaTheme.text, flex: 1, marginRight: 8 },
})
