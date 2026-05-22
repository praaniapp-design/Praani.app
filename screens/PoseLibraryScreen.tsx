import React, { useMemo, useState } from 'react'
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  FlatList,
  TextInput,
} from 'react-native'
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
import YogaTheme from '../constants/YogaTheme'
import type { MainStackParamList } from '../types'
import type { YogaPose } from '../data/yoga-types'

type Props = {
  route: RouteProp<MainStackParamList, 'PoseLibrary'>
  navigation: StackNavigationProp<MainStackParamList, 'PoseLibrary'>
}

export const PoseLibraryScreen: React.FC<Props> = ({ route, navigation }) => {
  const category = route.params?.category
  const officeChair = route.params?.officeChair
  const seniorShortlist = route.params?.seniorShortlist
  const [query, setQuery] = useState('')

  const poses = useMemo(() => {
    const base = officeChair
      ? OFFICE_CHAIR_POSES
      : seniorShortlist
      ? SENIOR_POSE_SLUGS.map((slug) => POSE_MAP[slug]).filter(Boolean)
      : category
      ? POSES_BY_CATEGORY[category] ?? []
      : YOGA_POSES
    const q = query.trim().toLowerCase()
    if (!q) return base.filter((p) => !p.is_transition)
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

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>
          {officeChair ? 'Chair at your desk' : category ? 'Category' : 'Pose dictionary'}
        </Text>
        <Text style={styles.count}>{poses.length} poses</Text>
      </View>
      <TextInput
        style={styles.search}
        placeholder="Search poses…"
        placeholderTextColor={YogaTheme.textMuted}
        value={query}
        onChangeText={setQuery}
      />
      <FlatList
        data={poses}
        keyExtractor={(p) => p.slug}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: YogaTheme.canvas },
  header: { padding: YogaTheme.spacing.lg, paddingBottom: 8 },
  back: { color: YogaTheme.accent, fontWeight: '600', marginBottom: 8 },
  title: { fontSize: 24, fontWeight: '700', color: YogaTheme.text },
  count: { fontSize: 14, color: YogaTheme.textSecondary, marginTop: 4 },
  search: {
    marginHorizontal: YogaTheme.spacing.lg,
    marginBottom: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: YogaTheme.radius.md,
    backgroundColor: YogaTheme.surface,
    borderWidth: 1,
    borderColor: YogaTheme.border,
    fontSize: 16,
    color: YogaTheme.text,
  },
  list: { paddingHorizontal: YogaTheme.spacing.lg, paddingBottom: 32 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: YogaTheme.surface,
    borderRadius: YogaTheme.radius.md,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
  },
  thumb: { width: 52, height: 52, marginRight: 12 },
  rowText: { flex: 1 },
  rowTitle: { fontSize: 16, fontWeight: '600', color: YogaTheme.text },
  rowMeta: { fontSize: 12, color: YogaTheme.textMuted, marginTop: 2 },
  chevron: { fontSize: 22, color: YogaTheme.textMuted },
})
