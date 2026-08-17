import React, { useCallback, useState } from 'react'
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useFocusEffect } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'
import { ScreenScrollView } from '../components/ScreenScrollView'
import { MeditoCoverImage } from '../components/medito/MeditoCoverImage'
import { MeditoPlayButton } from '../components/medito/MeditoPlayButton'
import { ListenLibraryCopy } from '../constants/ListenLibraryCopy'
import YogaTheme from '../constants/YogaTheme'
import { HomeFonts } from '../constants/HomeTypography'
import { displaySessionTitle } from '../utils/displaySessionText'
import type { MainStackParamList } from '../types'
import type { MeditoDownloadedTrack } from '../types/medito'
import { Icon } from '../components/ui/Icon'
import {
  getMeditoDownloads,
  removeMeditoDownload,
  resolveMeditoOfflineAudioUrl,
} from '../services/medito/meditoDownloads'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'MeditoDownloads'>
}

export const MeditoDownloadsScreen: React.FC<Props> = ({ navigation }) => {
  const [downloads, setDownloads] = useState<MeditoDownloadedTrack[]>([])

  const reload = useCallback(async () => {
    setDownloads(await getMeditoDownloads())
  }, [])

  useFocusEffect(
    useCallback(() => {
      reload()
    }, [reload])
  )

  const playDownload = async (item: MeditoDownloadedTrack) => {
    const offlineUri = (await resolveMeditoOfflineAudioUrl(item)) ?? item.remoteAudioUrl
    navigation.navigate('MeditoPlayer', {
      trackId: item.trackId,
      fileId: item.fileId,
      audioUrl: offlineUri,
      remoteAudioUrl: item.remoteAudioUrl,
      title: item.title,
      coverUrl: item.coverUrl,
      guideName: item.guideName,
      hasBackgroundSound: item.hasBackgroundSound,
    })
  }

  const confirmDelete = (item: MeditoDownloadedTrack) => {
    Alert.alert('Remove download', `Delete "${item.title}" from this device?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await removeMeditoDownload(item.trackId, item.fileId)
          reload()
        },
      },
    ])
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{ListenLibraryCopy.savedOfflineTitle}</Text>
        <Text style={styles.sub}>{ListenLibraryCopy.savedOfflineSub}</Text>
      </View>

      <ScreenScrollView contentContainerStyle={styles.scroll}>
        {downloads.length === 0 ? (
          <View style={styles.empty}>
            <Icon name="download" size={48} color={YogaTheme.textMuted} />
            <Text style={styles.emptyTitle}>{ListenLibraryCopy.savedOfflineEmptyTitle}</Text>
            <Text style={styles.emptyText}>{ListenLibraryCopy.savedOfflineEmptyBody}</Text>
          </View>
        ) : (
          downloads.map((item) => (
            <View key={`${item.trackId}-${item.fileId}`} style={styles.row}>
              <MeditoCoverImage url={item.coverUrl} style={styles.thumb} />
              <TouchableOpacity
                style={styles.info}
                onPress={() => playDownload(item)}
                activeOpacity={0.85}
              >
                <Text style={styles.rowTitle} numberOfLines={2}>
                  {displaySessionTitle(item.title)}
                </Text>
                {item.subtitle ? (
                  <Text style={styles.rowSub} numberOfLines={1}>
                    {displaySessionTitle(item.subtitle)}
                  </Text>
                ) : null}
                <Text style={styles.offline}>Offline · saved on device</Text>
              </TouchableOpacity>
              <MeditoPlayButton
                onPress={() => playDownload(item)}
                size={40}
                accessibilityLabel={`Play ${item.title}`}
              />
              <TouchableOpacity
                onPress={() => confirmDelete(item)}
                style={styles.deleteBtn}
                hitSlop={8}
              >
                <Icon name="delete-outline" size={22} color={YogaTheme.textMuted} />
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScreenScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: YogaTheme.canvas },
  header: { paddingHorizontal: YogaTheme.spacing.lg, paddingTop: 16, paddingBottom: 8 },
  back: { color: YogaTheme.accent, fontSize: 16, fontWeight: '600', marginBottom: 8 },
  title: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 28,
    color: '#FFFFFF',
    letterSpacing: -0.4,
  },
  sub: { fontSize: 14, color: YogaTheme.textSecondary, marginTop: 6, lineHeight: 20 },
  scroll: { padding: YogaTheme.spacing.lg, paddingBottom: 48 },
  empty: { alignItems: 'center', paddingTop: 48, paddingHorizontal: 24 },
  emptyTitle: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 18,
    color: '#FFFFFF',
    marginTop: 16,
  },
  emptyText: {
    fontSize: 14,
    color: YogaTheme.textSecondary,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: YogaTheme.surface,
    borderRadius: YogaTheme.radius.md,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
    padding: 12,
    marginBottom: 12,
  },
  thumb: { width: 56, height: 56, borderRadius: 8 },
  info: { flex: 1, marginLeft: 12, marginRight: 8 },
  rowTitle: { fontFamily: HomeFonts.extraBold, fontSize: 15, color: '#FFFFFF' },
  rowSub: { fontSize: 13, color: YogaTheme.textSecondary, marginTop: 2 },
  offline: { fontSize: 11, color: YogaTheme.accent, marginTop: 4, fontWeight: '600' },
  deleteBtn: { marginLeft: 4, padding: 4 },
})
