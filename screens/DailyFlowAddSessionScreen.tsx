import React from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import type { StackNavigationProp } from '@react-navigation/stack'
import type { RouteProp } from '@react-navigation/native'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import { ModalityDoorGrid } from '../components/dailyFlow/ModalityDoorGrid'
import type { ComposerModality } from '../components/dailyFlow/ModalityDoorGrid'
import { DisplayFonts, HomeFonts } from '../constants/HomeTypography'
import { HomeStudioTheme, PraaniTheme } from '../constants/HomeStudioTheme'
import { webMaxWidth } from '../constants/responsive'
import type { MainStackParamList } from '../types'
import { goBackOrHome } from '../utils/navigateToMain'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'DailyFlowAddSession'>
  route: RouteProp<MainStackParamList, 'DailyFlowAddSession'>
}

export function DailyFlowAddSessionScreen({ navigation }: Props): React.ReactElement {
  const onSelect = (modality: ComposerModality) => {
    navigation.replace('DailyFlowContentStudio', { modality })
  }

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[PraaniTheme.canvas, '#EDF2ED', PraaniTheme.canvas]}
        locations={[0, 0.4, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.topBar}>
          <HeaderBackButton
            onPress={() => goBackOrHome(navigation as never)}
            color={PraaniTheme.ink}
          />
        </View>
        <ScrollView
          contentContainerStyle={[styles.scroll, webMaxWidth()]}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.title}>Add a session</Text>
          <Text style={styles.lead}>
            Choose what comes next. You will pick the exact content in the next step.
          </Text>
          <ModalityDoorGrid onSelect={onSelect} />
        </ScrollView>
      </SafeAreaView>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: PraaniTheme.canvas },
  safe: { flex: 1 },
  topBar: { paddingHorizontal: 12, paddingTop: 4 },
  scroll: { paddingHorizontal: 20, paddingBottom: 40 },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 28,
    color: PraaniTheme.ink,
    letterSpacing: -0.5,
    marginTop: 8,
  },
  lead: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: HomeStudioTheme.textSecondary,
    lineHeight: 22,
    marginTop: 8,
    marginBottom: 22,
  },
})

export default DailyFlowAddSessionScreen
