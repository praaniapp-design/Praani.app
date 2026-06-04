import React from 'react'
import { FlatList, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import { StackNavigationProp } from '@react-navigation/stack'
import AppTheme from '../constants/AppTheme'
import { tabBarFloatingBottomInset } from '../constants/TabTheme'
import { DisplayFonts, HomeFonts } from '../constants/HomeTypography'
import {
  SOUND_CATEGORIES,
  SOUND_COVER_IMAGES,
  SOUND_TRACKS,
  getSoundTracksByCategory,
} from '../data/soundTherapy'
import type { SoundCategory, SoundTrack } from '../data/soundTherapy'
import type { MainStackParamList } from '../types'
import { Icon } from '../components/ui/Icon'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'SoundTherapy'>
}

function openTrack(navigation: Props['navigation'], track: SoundTrack) {
  const parent = navigation.getParent()
  const root = parent?.getParent() ?? parent ?? navigation
  ;(root as Props['navigation']).navigate('MeditoPlayer', {
    audioUrl: track.audioPath,
    title: track.title,
    coverUrl: '',
    hasBackgroundSound: false,
    trackId: track.id,
    fileId: track.id,
    remoteAudioUrl: track.audioPath,
    source: 'essentials',
  })
}

export default function SoundTherapyScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets()
  const scrollBottom = tabBarFloatingBottomInset(insets)

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: scrollBottom }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.eyebrow}>SOUND THERAPY</Text>
        <Text style={styles.title}>Binaural studio</Text>
        <Text style={styles.sub}>
          Frequency protocols for focus, calm, sleep, and nervous system recovery.
        </Text>

        <View style={styles.scienceCard}>
          <Icon
            name="information-circle-outline"
            size={20}
            color={AppTheme.colors.modality.sound}
          />
          <Text style={styles.scienceText}>
            Binaural beats entrain brainwave activity. Use headphones for the full effect.
          </Text>
        </View>

        {SOUND_CATEGORIES.map((cat) => (
          <View key={cat.id} style={styles.section}>
            <Text style={styles.sectionTitle}>{cat.label}</Text>
            <Text style={styles.sectionHint}>{cat.description}</Text>
            <FlatList
              horizontal
              data={getSoundTracksByCategory(cat.id)}
              keyExtractor={(t) => t.id}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.carousel}
              renderItem={({ item }) => (
                <SoundTrackCard track={item} onPress={() => openTrack(navigation, item)} />
              )}
            />
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  )
}

function SoundTrackCard({ track, onPress }: { track: SoundTrack; onPress: () => void }) {
  const cover = SOUND_COVER_IMAGES[track.coverKey]
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.9}>
      {cover ? (
        <Image source={cover} style={styles.cardImage} resizeMode="cover" />
      ) : (
        <View style={[styles.cardImage, styles.cardImageFallback]} />
      )}
      <View style={styles.cardOverlay} />
      <View style={styles.cardBody}>
        <Text style={styles.cardFreq}>{track.frequencyHz} Hz</Text>
        <Text style={styles.cardTitle} numberOfLines={2}>
          {track.title}
        </Text>
        <Text style={styles.cardSub} numberOfLines={1}>
          {track.durationMin} min
        </Text>
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppTheme.hub.appBackground },
  scroll: { paddingHorizontal: 20 },
  eyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 2,
    color: AppTheme.colors.modality.sound,
    marginTop: 8,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 36,
    color: AppTheme.hub.text,
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: AppTheme.hub.textSecondary,
    lineHeight: 22,
    marginBottom: 16,
  },
  scienceCard: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: AppTheme.hub.surface,
    padding: 14,
    borderRadius: AppTheme.radius.md,
    borderWidth: 1,
    borderColor: AppTheme.hub.borderLight,
    marginBottom: 24,
  },
  scienceText: {
    flex: 1,
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: AppTheme.hub.textSecondary,
    lineHeight: 18,
  },
  section: { marginBottom: 24 },
  sectionTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 18,
    color: AppTheme.hub.text,
    marginBottom: 4,
  },
  sectionHint: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: AppTheme.hub.textMuted,
    marginBottom: 12,
  },
  carousel: { gap: 12, paddingRight: 8 },
  card: {
    width: 160,
    height: 200,
    borderRadius: AppTheme.radius.lg,
    overflow: 'hidden',
    backgroundColor: AppTheme.dark.surface,
  },
  cardImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  cardImageFallback: { backgroundColor: AppTheme.colors.modality.sound },
  cardOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10, 14, 26, 0.45)',
  },
  cardBody: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 12,
  },
  cardFreq: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    color: AppTheme.dark.accentTeal,
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  cardTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 15,
    color: '#fff',
    marginBottom: 2,
  },
  cardSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: 'rgba(255,255,255,0.75)',
  },
})
