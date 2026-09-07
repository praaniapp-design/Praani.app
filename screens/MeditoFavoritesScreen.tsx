import React from 'react'
import { StyleSheet, Text, TouchableOpacity } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { StackNavigationProp } from '@react-navigation/stack'
import { ScreenScrollView } from '../components/ScreenScrollView'
import { MeditoFavoritesCarousel } from '../components/medito/MeditoFavoritesCarousel'
import { HomeFonts } from '../constants/HomeTypography'
import { ListenLibraryCopy } from '../constants/ListenLibraryCopy'
import YogaTheme from '../constants/YogaTheme'
import { useMeditoFavorites } from '../hooks/useMeditoFavorites'
import type { MainStackParamList } from '../types'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'MeditoFavorites'>
}

export const MeditoFavoritesScreen: React.FC<Props> = ({ navigation }) => {
  const { favorites, isLoading } = useMeditoFavorites()

  return (
    <SafeAreaView style={styles.safe}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>
      <Text style={styles.title}>{ListenLibraryCopy.yourPicksTitle}</Text>
      <Text style={styles.sub}>Sessions and collections you have saved</Text>

      <ScreenScrollView>
        {isLoading ? (
          <Text style={styles.muted}>Loading…</Text>
        ) : favorites.length === 0 ? (
          <Text style={styles.muted}>{ListenLibraryCopy.yourPicksEmpty}</Text>
        ) : (
          <MeditoFavoritesCarousel items={favorites} navigation={navigation} />
        )}
      </ScreenScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: YogaTheme.canvas },
  backBtn: { paddingHorizontal: YogaTheme.spacing.lg, paddingTop: 16 },
  backText: { color: YogaTheme.accent, fontSize: 16, fontFamily: HomeFonts.semiBold },
  title: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 28,
    color: YogaTheme.textPrimary,
    paddingHorizontal: YogaTheme.spacing.lg,
    marginTop: 8,
    letterSpacing: -0.5,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: YogaTheme.textSecondary,
    paddingHorizontal: YogaTheme.spacing.lg,
    marginTop: 4,
    marginBottom: 16,
  },
  muted: { paddingHorizontal: YogaTheme.spacing.lg, color: YogaTheme.textMuted },
})
