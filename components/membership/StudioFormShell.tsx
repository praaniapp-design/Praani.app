import React from 'react'
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native'
import type { StyleProp, ViewStyle } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { HeaderBackButton } from '../ui/HeaderBackButton'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { webMaxWidth } from '../../constants/responsive'

type Props = {
  title: string
  subtitle?: string
  onBack: () => void
  children: React.ReactNode
  footer?: React.ReactNode
  scrollStyle?: StyleProp<ViewStyle>
  keyboardAvoid?: boolean
  contentMaxWidth?: number
}

export function StudioFormShell({
  title,
  subtitle,
  onBack,
  children,
  footer,
  scrollStyle,
  keyboardAvoid = false,
  contentMaxWidth = 480,
}: Props): React.ReactElement {
  const scroll = (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[styles.scroll, scrollStyle]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {title ? <Text style={styles.title}>{title}</Text> : null}
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      {children}
    </ScrollView>
  )

  const body = (
    <>
      {scroll}
      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </>
  )

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={[styles.shell, webMaxWidth(contentMaxWidth)]}>
        <View style={styles.topBar}>
          <HeaderBackButton onPress={onBack} color={PraaniTheme.ink} />
        </View>
        {keyboardAvoid ? (
          <KeyboardAvoidingView
            style={styles.flex}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            {body}
          </KeyboardAvoidingView>
        ) : (
          <View style={styles.flex}>{body}</View>
        )}
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    minHeight: 0,
    backgroundColor: HomeStudioTheme.canvas,
  },
  shell: {
    flex: 1,
    minHeight: 0,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 20,
  },
  topBar: {
    paddingTop: 4,
    paddingBottom: 4,
  },
  flex: { flex: 1, minHeight: 0 },
  scroll: {
    flexGrow: 1,
    paddingBottom: 36,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 34,
    color: PraaniTheme.ink,
    letterSpacing: -0.6,
    lineHeight: 40,
    marginTop: 4,
    marginBottom: 20,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    lineHeight: 21,
    color: PraaniTheme.sub,
    marginTop: -12,
    marginBottom: 20,
  },
  footer: {
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 16 : 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: PraaniTheme.border,
    backgroundColor: HomeStudioTheme.canvas,
  },
})
