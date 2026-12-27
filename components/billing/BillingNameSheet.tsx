/** "Name on receipt" bottom sheet: first receipt download, or edit from You. Evergreen Night. */
import React, { useEffect, useState } from 'react'
import { ProductCopy } from '../../constants/ProductCopy'
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'

type Props = {
  visible: boolean
  initialName: string
  busy?: boolean
  error?: string | null
  submitLabel?: string
  onSubmit: (name: string) => void
  onClose: () => void
}

export function BillingNameSheet({
  visible,
  initialName,
  busy,
  error,
  submitLabel = 'Download receipt',
  onSubmit,
  onClose,
}: Props): React.ReactElement {
  const [name, setName] = useState(initialName)
  useEffect(() => {
    if (visible) {
      setName(initialName)
    }
  }, [visible, initialName])
  const clean = name.trim().replace(/\s+/g, ' ')
  const valid = clean.length >= 2 && clean.length <= 80
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable
        style={s.scrim}
        onPress={onClose}
        accessibilityLabel={ProductCopy.membership.fields.close}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={s.dock}
        pointerEvents="box-none"
      >
        <View style={s.sheet} testID="billing-name-sheet">
          <View style={s.grab} />
          <Text style={s.title} accessibilityRole="header">
            Billing Name
          </Text>
          <Text style={s.label}>Billing name</Text>
          <TextInput
            value={name}
            onChangeText={(v) => setName(v.slice(0, 80))}
            style={s.input}
            autoCapitalize="words"
            autoCorrect={false}
            autoFocus
            placeholder={ProductCopy.membership.fields.billingNamePlaceholder}
            placeholderTextColor="rgba(74,94,85,0.55)"
            accessibilityLabel={ProductCopy.membership.fields.billingNameInput}
            testID="billing-name-input"
            returnKeyType="done"
            onSubmitEditing={() => valid && !busy && onSubmit(clean)}
          />
          <Text style={s.helper}>Shown exactly like this on your receipt.</Text>
          {error ? <Text style={s.error}>{error}</Text> : null}
          <Pressable
            onPress={() => valid && !busy && onSubmit(clean)}
            disabled={!valid || busy}
            style={[s.cta, (!valid || busy) && { opacity: 0.5 }]}
            accessibilityRole="button"
            accessibilityState={{ disabled: !valid || busy }}
            testID="billing-name-submit"
          >
            {busy ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={s.ctaT}>{submitLabel}</Text>
            )}
          </Pressable>
          <Pressable onPress={onClose} style={s.cancel} accessibilityRole="button">
            <Text style={s.cancelT}>Cancel</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}

const s = StyleSheet.create({
  scrim: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(5,10,8,.7)' },
  dock: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    backgroundColor: '#EDF2ED',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(168,112,28,0.3)',
    paddingHorizontal: 22,
    paddingTop: 10,
    paddingBottom: 28,
    ...(Platform.OS === 'web' ? ({ boxShadow: '0 -18px 50px rgba(16,48,36,0.14)' } as object) : {}),
  },
  grab: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(16,48,36,0.2)',
    marginBottom: 18,
  },
  title: { color: '#10271E', fontFamily: 'Fraunces_400Regular', fontSize: 26, lineHeight: 32 },
  label: {
    marginTop: 18,
    color: '#8A5A12',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
    letterSpacing: 0.6,
  },
  input: {
    marginTop: 8,
    minHeight: 52,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(16,48,36,0.2)',
    backgroundColor: 'rgba(16,48,36,0.04)',
    paddingHorizontal: 16,
    color: '#10271E',
    fontFamily: 'Inter_500Medium',
    fontSize: 17,
  },
  helper: {
    marginTop: 8,
    color: 'rgba(74,94,85,0.9)',
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
  },
  error: { marginTop: 8, color: '#F0A79B', fontFamily: 'Inter_500Medium', fontSize: 13 },
  cta: {
    marginTop: 22,
    minHeight: 54,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#8A5A12',
    ...(Platform.OS === 'web'
      ? ({
          backgroundImage: 'linear-gradient(135deg,#8A5A12 0%,#8A5A12 55%,#8A5A12 100%)',
        } as object)
      : {}),
  },
  ctaT: { color: '#FFFFFF', fontFamily: 'Inter_700Bold', fontSize: 15.5 },
  cancel: { alignSelf: 'center', paddingVertical: 12, marginTop: 4 },
  cancelT: { color: 'rgba(16,48,36,0.6)', fontFamily: 'Inter_500Medium', fontSize: 14 },
})
