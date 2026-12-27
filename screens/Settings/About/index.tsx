import * as Application from 'expo-application'
import Constants from 'expo-constants'
import * as React from 'react'
import { BED_CREDIT } from '../../../components/settings/BackgroundMusicCard'
import { SOUND_CREDITS } from '../../../services/sounds/soundLoops'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import { useNavigation } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'
import { HeaderBackButton } from '../../../components/ui/HeaderBackButton'
import { AppConfig } from '../../../constants/AppConfig'
import { PraaniTheme } from '../../../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts } from '../../../constants/HomeTypography'
import { ProductCopy } from '../../../constants/ProductCopy'
import { tabBarFloatingBottomInset } from '../../../constants/TabTheme'
import { webMaxWidth } from '../../../constants/responsive'
import type { MainStackParamList, ProfileParamList } from '../../../types'
import { openURL } from '../../../utils'
import { goBackOrHome } from '../../../utils/navigateToMain'

const A = ProductCopy.about
const P = ProductCopy.profile

const appVersion = Application.nativeApplicationVersion ?? Constants.expoConfig?.version ?? '—'

const buildVersion = Application.nativeBuildVersion ?? Constants.expoConfig?.ios?.buildNumber ?? '—'

export default function About(): React.ReactElement {
  const insets = useSafeAreaInsets()
  const scrollBottom = tabBarFloatingBottomInset(insets, 24)
  const navigation = useNavigation<StackNavigationProp<ProfileParamList, 'AboutScreen'>>()

  const openLegal = (doc: 'terms' | 'privacy' | 'refund' | 'shipping' | 'health') => {
    const main =
      (navigation.getParent()?.getParent() as
        | StackNavigationProp<MainStackParamList>
        | undefined) ?? (navigation as unknown as StackNavigationProp<MainStackParamList>)
    main.navigate('LegalDocument', { doc })
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={[styles.shell, webMaxWidth()]}>
        <HeaderBackButton
          onPress={() => goBackOrHome(navigation as never)}
          color={PraaniTheme.ink}
        />
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingBottom: scrollBottom }]}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.title}>{A.title}</Text>
          <Text style={styles.body}>{A.whatBody}</Text>

          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>{A.version}</Text>
            <Text style={styles.metaValue}>{appVersion}</Text>
          </View>
          {buildVersion !== '—' ? (
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>{A.build}</Text>
              <Text style={styles.metaValue}>{buildVersion}</Text>
            </View>
          ) : null}

          <Text style={styles.heading}>{A.support}</Text>
          <Text style={styles.body}>
            <Text
              style={styles.link}
              onPress={() => void openURL(`mailto:${AppConfig.supportEmail}`)}
            >
              {AppConfig.supportEmail}
            </Text>
          </Text>

          <Text style={styles.heading}>Credits</Text>
          <Text style={styles.body}>{BED_CREDIT}</Text>
          <Text style={styles.body} testID="about-sound-credits">
            {`Sounds: ${SOUND_CREDITS.join(
              '; '
            )}. Brown noise is a Praani original. All CC0, from Freesound and the Free Music Archive.`}
          </Text>

          <Text style={styles.heading}>{A.policies}</Text>
          <Pressable onPress={() => openLegal('terms')} accessibilityRole="button">
            <Text style={styles.link}>{P.terms}</Text>
          </Pressable>
          <Pressable onPress={() => openLegal('privacy')} accessibilityRole="button">
            <Text style={styles.link}>{P.privacy}</Text>
          </Pressable>
          <Pressable onPress={() => openLegal('health')} accessibilityRole="button">
            <Text style={styles.link}>{P.health}</Text>
          </Pressable>
          <Pressable onPress={() => openLegal('refund')} accessibilityRole="button">
            <Text style={styles.link}>{P.refund}</Text>
          </Pressable>
          <Pressable onPress={() => openLegal('shipping')} accessibilityRole="button">
            <Text style={styles.link}>{P.shipping}</Text>
          </Pressable>
        </ScrollView>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: PraaniTheme.canvas },
  shell: { flex: 1, paddingHorizontal: PraaniTheme.spacing.xl },
  scroll: { paddingBottom: 40 },
  title: {
    fontFamily: DisplayFonts.regular,
    fontSize: PraaniTheme.type.display.fontSize,
    lineHeight: PraaniTheme.type.display.lineHeight,
    color: PraaniTheme.ink,
    letterSpacing: -0.6,
    marginTop: 4,
    marginBottom: 16,
  },
  heading: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: PraaniTheme.ink,
    marginTop: 16,
    marginBottom: 8,
  },
  body: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    lineHeight: 22,
    color: PraaniTheme.sub,
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: PraaniTheme.border,
  },
  metaLabel: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: PraaniTheme.sub,
  },
  metaValue: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: PraaniTheme.ink,
  },
  link: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: PraaniTheme.primary,
    paddingVertical: 12,
  },
})
