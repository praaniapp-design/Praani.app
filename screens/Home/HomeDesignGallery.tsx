import { StackNavigationProp } from '@react-navigation/stack'
import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { CONCEPT_GALLERY_ITEMS } from '../../components/home/concepts/homeConceptData'
import AppTheme from '../../constants/AppTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import type { HomeParamList } from '../../types'
import { Icon } from '../../components/ui/Icon'

type Props = {
  navigation: StackNavigationProp<HomeParamList, 'HomeDesignGallery'>
}

export default function HomeDesignGallery({ navigation }: Props): React.ReactElement {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <TouchableOpacity style={styles.backRow} onPress={() => navigation.navigate('HomeScreen')}>
          <Icon name="chevron-back" size={22} color={AppTheme.hub.text} />
          <Text style={styles.backText}>Current home</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Compare home designs</Text>
        <Text style={styles.sub}>
          Three production-grade concepts. Open each full screen, then tell us which one to ship as
          your real Home tab.
        </Text>

        {CONCEPT_GALLERY_ITEMS.map((item) => (
          <View key={item.id} style={styles.card}>
            <LinearGradient
              colors={item.gradient as [string, string]}
              style={styles.preview}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={[styles.previewTitle, item.id === 'studio' && styles.previewTitleLight]}>
                {item.title}
              </Text>
              <Text style={[styles.previewTag, item.id === 'studio' && styles.previewTagLight]}>
                {item.tagline}
              </Text>
            </LinearGradient>
            <View style={styles.cardBody}>
              <Text style={styles.cardDesc}>{item.description}</Text>
              <TouchableOpacity
                style={[styles.openBtn, { backgroundColor: item.accent }]}
                onPress={() => navigation.navigate(item.route)}
                activeOpacity={0.9}
              >
                <Text style={styles.openBtnText}>Open concept →</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

        <Text style={styles.footer}>
          Your current Home tab is unchanged until you pick a winner. Sound stays in the bottom tab
          on all concepts.
        </Text>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: AppTheme.hub.appBackground,
  },
  scroll: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 8,
    marginBottom: 8,
  },
  backText: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: AppTheme.hub.textSecondary,
  },
  title: {
    fontFamily: HomeFonts.bold,
    fontSize: 28,
    color: AppTheme.hub.text,
    letterSpacing: -0.4,
    marginBottom: 8,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: AppTheme.hub.textSecondary,
    lineHeight: 22,
    marginBottom: 24,
  },
  card: {
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 20,
    backgroundColor: AppTheme.hub.surface,
    borderWidth: 1,
    borderColor: AppTheme.hub.borderLight,
    ...AppTheme.shadows.card,
  },
  preview: {
    height: 120,
    padding: 20,
    justifyContent: 'flex-end',
  },
  previewTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 26,
    color: AppTheme.hub.text,
  },
  previewTitleLight: { color: '#FFFFFF' },
  previewTag: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: AppTheme.hub.textSecondary,
    marginTop: 4,
  },
  previewTagLight: { color: 'rgba(255,255,255,0.75)' },
  cardBody: { padding: 18 },
  cardDesc: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: AppTheme.hub.textSecondary,
    lineHeight: 20,
    marginBottom: 14,
  },
  openBtn: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  openBtnText: {
    fontFamily: HomeFonts.bold,
    fontSize: 15,
    color: '#FFFFFF',
  },
  footer: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: AppTheme.hub.textMuted,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 8,
  },
})
