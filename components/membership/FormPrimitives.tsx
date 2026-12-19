import React from 'react'
import {
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'
import { HomeFonts } from '../../constants/HomeTypography'

type FieldProps = {
  label: string
  value: string
  onChangeText: (text: string) => void
  placeholder?: string
  multiline?: boolean
  keyboardType?: KeyboardTypeOptions
  maxLength?: number
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters'
  containerStyle?: StyleProp<ViewStyle>
  inputStyle?: StyleProp<TextStyle>
  readOnly?: boolean
  disabled?: boolean
  secureTextEntry?: boolean
  error?: string | null
  helper?: string | null
  required?: boolean
  /** Fixed text shown before the input, e.g. +91. Not part of the value. */
  prefix?: string
  /** Browser autofill hint; 'off' stops stored values being filled in. */
  autoComplete?: 'off' | 'tel-national' | 'email' | 'name'
}

export function FormSection({
  title,
  children,
  style,
}: {
  title?: string
  children: React.ReactNode
  style?: StyleProp<ViewStyle>
}) {
  return (
    <View style={[styles.section, style]}>
      {title ? <Text style={styles.sectionTitle}>{title}</Text> : null}
      <View style={styles.sectionBody}>{children}</View>
    </View>
  )
}

export function FormField({
  label,
  value,
  onChangeText,
  placeholder,
  multiline,
  keyboardType,
  maxLength,
  autoCapitalize = 'sentences',
  containerStyle,
  inputStyle,
  readOnly,
  disabled,
  secureTextEntry,
  error,
  helper,
  required,
  prefix,
  autoComplete,
}: FieldProps) {
  const locked = Boolean(readOnly || disabled)
  return (
    <View style={[styles.field, containerStyle]}>
      <Text style={styles.label}>
        {label}
        {required ? <Text style={styles.required}> *</Text> : null}
      </Text>
      <View style={prefix ? styles.prefixRow : undefined}>
        {prefix ? <Text style={styles.prefix}>{prefix}</Text> : null}
        <TextInput
          autoComplete={autoComplete}
          style={[
            styles.input,
            prefix ? styles.inputWithPrefix : null,
            multiline && styles.inputMulti,
            locked && styles.inputReadOnly,
            error ? styles.inputError : null,
            inputStyle,
          ]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={PraaniTheme.muted}
          multiline={multiline}
          keyboardType={keyboardType}
          maxLength={maxLength}
          autoCapitalize={autoCapitalize}
          editable={!locked}
          accessibilityLabel={label}
          accessibilityHint={error ?? undefined}
          secureTextEntry={secureTextEntry}
        />
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {!error && helper ? <Text style={styles.helper}>{helper}</Text> : null}
    </View>
  )
}

export function FormRow({ children }: { children: React.ReactNode }) {
  return <View style={styles.row}>{children}</View>
}

export function FormDivider() {
  return <View style={styles.divider} />
}

export function formatIndianShippingAddress(parts: {
  street: string
  line2: string
  city: string
  state: string
  pin: string
}): string {
  return [
    parts.street.trim(),
    parts.line2.trim(),
    `${parts.city.trim()}, ${parts.state.trim()} ${parts.pin.trim()}`,
  ].join('\n')
}

const styles = StyleSheet.create({
  section: {
    marginBottom: PraaniTheme.spacing.xxl,
  },
  sectionTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    lineHeight: 16,
    color: PraaniTheme.muted,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: PraaniTheme.spacing.md,
  },
  sectionBody: {
    gap: 0,
  },
  field: {
    marginBottom: 14,
  },
  label: {
    fontFamily: HomeFonts.medium,
    fontSize: PraaniTheme.type.label.fontSize,
    lineHeight: PraaniTheme.type.label.lineHeight,
    color: PraaniTheme.sub,
    marginBottom: 6,
  },
  required: {
    color: PraaniTheme.danger,
  },
  input: {
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 14 : 12,
    fontFamily: HomeFonts.medium,
    fontSize: 16,
    color: PraaniTheme.ink,
    backgroundColor: PraaniTheme.card,
  },
  prefixRow: { position: 'relative', justifyContent: 'center' },
  prefix: {
    position: 'absolute',
    left: 14,
    zIndex: 1,
    fontFamily: HomeFonts.medium,
    fontSize: 16,
    color: PraaniTheme.muted,
  },
  inputWithPrefix: { paddingLeft: 52 },
  inputMulti: {
    minHeight: 88,
    textAlignVertical: 'top',
    paddingTop: 14,
  },
  inputReadOnly: {
    backgroundColor: HomeStudioTheme.canvas,
    color: PraaniTheme.sub,
  },
  inputError: {
    borderColor: PraaniTheme.danger,
  },
  error: {
    fontFamily: HomeFonts.medium,
    fontSize: PraaniTheme.type.caption.fontSize,
    lineHeight: PraaniTheme.type.caption.lineHeight,
    color: PraaniTheme.danger,
    marginTop: 6,
  },
  helper: {
    fontFamily: HomeFonts.medium,
    fontSize: PraaniTheme.type.caption.fontSize,
    lineHeight: PraaniTheme.type.caption.lineHeight,
    color: PraaniTheme.muted,
    marginTop: 6,
  },
  row: {
    flexDirection: 'row',
    gap: PraaniTheme.spacing.md,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: PraaniTheme.border,
    marginVertical: PraaniTheme.spacing.xl,
  },
})
