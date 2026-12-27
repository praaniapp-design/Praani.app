import React from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { RouteProp } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import { PraaniTheme } from '../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts } from '../constants/HomeTypography'
import { webMaxWidth } from '../constants/responsive'
import { getLegalDocument, parseLegalDocId } from '../data/legal/documents'
import type { MainStackParamList } from '../types'
import { goBackOrHome } from '../utils/navigateToMain'

/** Text-only page: focusable so a keyboard can scroll it. */
const KEYBOARD_SCROLL = { tabIndex: 0 } as object

type Props = {
  route: RouteProp<MainStackParamList, 'LegalDocument'>
  navigation: StackNavigationProp<MainStackParamList, 'LegalDocument'>
}

export function LegalDocumentScreen({ route, navigation }: Props): React.ReactElement {
  const doc = getLegalDocument(parseLegalDocId(route.params?.doc) ?? 'terms')

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={[styles.shell, webMaxWidth()]}>
        <HeaderBackButton
          onPress={() => goBackOrHome(navigation as never)}
          color={PraaniTheme.ink}
        />
        <ScrollView
          {...KEYBOARD_SCROLL}
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.title}>{doc.title}</Text>
          <Text style={styles.summary}>{doc.summary}</Text>
          {doc.sections.map((section) => (
            <View key={section.heading} style={styles.section}>
              <Text style={styles.heading}>{section.heading}</Text>
              {section.paragraphs.map((p) => (
                <Text key={p.slice(0, 48)} style={styles.body}>
                  {p}
                </Text>
              ))}
            </View>
          ))}
        </ScrollView>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: PraaniTheme.canvas },
  shell: { flex: 1, paddingHorizontal: PraaniTheme.spacing.xl },
  scroll: { paddingBottom: 48 },
  title: {
    fontFamily: DisplayFonts.regular,
    fontSize: PraaniTheme.type.display.fontSize,
    lineHeight: PraaniTheme.type.display.lineHeight,
    color: PraaniTheme.ink,
    letterSpacing: -0.6,
    marginTop: 4,
  },
  summary: {
    fontFamily: HomeFonts.medium,
    fontSize: PraaniTheme.type.body.fontSize,
    lineHeight: PraaniTheme.type.body.lineHeight,
    color: PraaniTheme.sub,
    marginTop: 8,
    marginBottom: 20,
  },
  section: { marginBottom: 22 },
  heading: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: PraaniTheme.ink,
    marginBottom: 8,
  },
  body: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    lineHeight: 22,
    color: PraaniTheme.sub,
    marginBottom: 10,
  },
})
