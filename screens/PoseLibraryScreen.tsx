import React, { useMemo, useState } from 'react'
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  TextInput,
  Platform,
} from 'react-native'
import { ScreenScrollView } from '../components/ScreenScrollView'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import { RouteProp } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'
import {
  YOGA_POSES,
  POSES_BY_CATEGORY,
  OFFICE_CHAIR_POSES,
  SENIOR_POSE_SLUGS,
  POSE_MAP,
} from '../data/yoga-data'
import { PoseIllustration } from '../components/yoga/PoseIllustration'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import YogaTheme from '../constants/YogaTheme'
import { HomeFonts } from '../constants/HomeTypography'
import type { MainStackParamList } from '../types'
import type { YogaPose } from '../data/yoga-types'
import { goBackOrHome } from '../utils/navigateToMain'

type Props = {
  route: RouteProp<MainStackParamList, 'PoseLibrary'>
  navigation: StackNavigationProp<MainStackParamList, 'PoseLibrary'>
}

function formatCategoryLabel(category?: string): string {
  if (!category) {
    return 'Pose dictionary'
  }
  return category
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

export const PoseLibraryScreen: React.FC<Props> = ({ route, navigation }) => {
  const category = route.params?.category
  const officeChair = route.params?.officeChair
  const seniorShortlist = route.params?.seniorShortlist
  const [query, setQuery] = useState('')
  const insets = useSafeAreaInsets()

  const screenTitle = officeChair
    ? 'Seated poses'
    : seniorShortlist
    ? 'Gentle poses'
    : formatCategoryLabel(category)

  const poses = useMemo(() => {
    const base = officeChair
      ? OFFICE_CHAIR_POSES
      : seniorShortlist
      ? SENIOR_POSE_SLUGS.map((slug) => POSE_MAP[slug]).filter(Boolean)
      : category
      ? POSES_BY_CATEGORY[category] ?? []
      : YOGA_POSES
    const q = query.trim().toLowerCase()
    if (!q) {
      return base.filter((p) => !p.is_transition)
    }
    return base.filter(
      (p) =>
        p.english_name.toLowerCase().includes(q) ||
        p.slug.includes(q) ||
        p.category_label.toLowerCase().includes(q)
    )
  }, [category, officeChair, seniorShortlist, query])

  const renderItem = ({ item }: { item: YogaPose }) => (
    <TouchableOpacity
      style={styles.row}
      onPress={() => navigation.navigate('PoseDetail', { poseSlug: item.slug })}
    >
      <PoseIllustration poseSlug={item.slug} style={styles.thumb} />
      <View style={styles.rowText}>
        <Text style={styles.rowTitle} numberOfLines={1}>
          {item.english_name}
        </Text>
        <Text style={styles.rowMeta}>
          {item.difficulty_level} · {item.category_label}
        </Text>
      </View>
      <Text style={styles.chevron}>›</Text>
    </TouchableOpacity>
  )

  const listHeader = (
    <>
      <View style={styles.header}>
        <HeaderBackButton onPress={() => goBackOrHome(navigation as never)} />
        <Text style={styles.title}>{screenTitle}</Text>
        <Text style={styles.count}>{poses.length} poses</Text>
      </View>
      <TextInput
        style={styles.search}
        placeholder="Search poses…"
        placeholderTextColor={YogaTheme.textMuted}
        value={query}
        onChangeText={setQuery}
      />
    </>
  )

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {Platform.OS === 'web' ? (
        <ScreenScrollView
          contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 16 }]}
          keyboardShouldPersistTaps="handled"
        >
          {listHeader}
          {poses.length === 0 ? (
            <Text style={styles.empty}>No poses match your search. Try a different term.</Text>
          ) : (
            poses.map((item) => <View key={item.slug}>{renderItem({ item })}</View>)
          )}
        </ScreenScrollView>
      ) : (
        <FlatList
          style={styles.listFlex}
          data={poses}
          keyExtractor={(p) => p.slug}
          renderItem={renderItem}
          ListHeaderComponent={listHeader}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 16 }]}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Text style={styles.empty}>No poses match your search. Try a different term.</Text>
          }
        />
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: YogaTheme.appBackground,
    ...(Platform.OS === 'web' ? ({ height: '100%', overflow: 'hidden' } as const) : null),
  },
  listFlex: { flex: 1 },
  header: { padding: YogaTheme.spacing.lg, paddingBottom: 8 },
  title: {
    fontFamily: 'Fraunces_400Regular',
    fontSize: 26,
    color: '#10271E',
    letterSpacing: -0.4,
    marginTop: 8,
  },
  count: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: YogaTheme.textSecondary,
    marginTop: 4,
  },
  search: {
    marginHorizontal: YogaTheme.spacing.lg,
    marginBottom: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: YogaTheme.radius.md,
    backgroundColor: YogaTheme.cardBackground,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
    fontSize: 16,
    color: YogaTheme.textPrimary,
  },
  list: { paddingHorizontal: YogaTheme.spacing.lg },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: YogaTheme.cardBackground,
    borderRadius: YogaTheme.radius.md,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
  },
  thumb: { width: 52, height: 52, marginRight: 12 },
  rowText: { flex: 1 },
  rowTitle: {
    fontFamily: 'Fraunces_400Regular',
    fontSize: 16,
    color: '#10271E',
  },
  rowMeta: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: YogaTheme.textMuted,
    marginTop: 2,
  },
  chevron: { fontSize: 22, color: YogaTheme.textMuted },
  empty: {
    padding: 24,
    textAlign: 'center',
    color: YogaTheme.textMuted,
    fontSize: 15,
  },
})
