import React from 'react'
import { SCREEN_SCROLL_STYLE } from '../constants/screenScrollStyle'
import { webMaxWidth } from '../constants/responsive'
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { RouteProp } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'
import { POSE_MAP, getNeighbors } from '../data/yoga-data'
import { PoseIllustration } from '../components/yoga/PoseIllustration'
import YogaTheme from '../constants/YogaTheme'
import { HomeFonts } from '../constants/HomeTypography'
import type { MainStackParamList } from '../types'
import { goBackOrHome } from '../utils/navigateToMain'

type Props = {
  route: RouteProp<MainStackParamList, 'PoseDetail'>
  navigation: StackNavigationProp<MainStackParamList, 'PoseDetail'>
}

export const PoseDetailScreen: React.FC<Props> = ({ route, navigation }) => {
  const pose = route.params?.poseSlug ? POSE_MAP[route.params.poseSlug] : undefined
  if (!pose) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.title}>Pose not found</Text>
        <TouchableOpacity onPress={() => goBackOrHome(navigation)}>
          <Text style={styles.back}>Go back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    )
  }

  const neighbors = getNeighbors(pose.slug)
    .filter((n) => !n.is_transition)
    .slice(0, 8)
  const transitions = getNeighbors(pose.slug)
    .filter((n) => n.is_transition)
    .slice(0, 4)
  const diffKey = pose.difficulty_level.toLowerCase() as keyof typeof YogaTheme.difficulty
  const diffColor = YogaTheme.difficulty[diffKey] ?? YogaTheme.accent

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={SCREEN_SCROLL_STYLE}
        contentContainerStyle={[styles.scroll, webMaxWidth()]}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity onPress={() => goBackOrHome(navigation)} style={styles.backBtn}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>

        <View style={styles.hero}>
          <PoseIllustration poseSlug={pose.slug} style={styles.heroImg} />
        </View>

        <Text style={styles.title}>{pose.english_name}</Text>
        <View style={styles.tagRow}>
          <View style={[styles.tag, { backgroundColor: diffColor + '18' }]}>
            <Text style={[styles.tagText, { color: diffColor }]}>{pose.difficulty_level}</Text>
          </View>
          <View style={styles.tag}>
            <Text style={styles.tagText}>{pose.category_label}</Text>
          </View>
          {pose.is_transition && (
            <View style={[styles.tag, styles.tagTransition]}>
              <Text style={[styles.tagText, { color: YogaTheme.transition }]}>Transition</Text>
            </View>
          )}
        </View>

        <Text style={styles.section}>Instructions</Text>
        <Text style={styles.body}>{pose.pose_description}</Text>

        {pose.pose_benefits ? (
          <>
            <Text style={styles.section}>Benefits</Text>
            <Text style={styles.body}>{pose.pose_benefits}</Text>
          </>
        ) : null}

        {pose.instructions.length > 1 && (
          <>
            <Text style={styles.section}>Steps</Text>
            {pose.instructions.map((step, i) => (
              <Text key={i} style={styles.step}>
                {i + 1}. {step}
              </Text>
            ))}
          </>
        )}

        {transitions.length > 0 && (
          <>
            <Text style={styles.section}>Transition poses</Text>
            <View style={styles.chipWrap}>
              {transitions.map((n) => (
                <TouchableOpacity
                  key={n.slug}
                  style={styles.chip}
                  onPress={() => navigation.push('PoseDetail', { poseSlug: n.slug })}
                >
                  <Text style={styles.chipLabel}>{n.english_name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}

        {neighbors.length > 0 && (
          <>
            <Text style={styles.section}>Related poses</Text>
            <View style={styles.chipWrap}>
              {neighbors.map((n) => (
                <TouchableOpacity
                  key={n.slug}
                  style={styles.chip}
                  onPress={() => navigation.push('PoseDetail', { poseSlug: n.slug })}
                >
                  <Text style={styles.chipLabel}>{n.english_name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: YogaTheme.canvas },
  scroll: { padding: YogaTheme.spacing.lg, paddingBottom: 40 },
  backBtn: { marginBottom: 8 },
  back: { color: YogaTheme.accent, fontWeight: '600', fontSize: 16 },
  hero: {
    alignItems: 'center',
    backgroundColor: YogaTheme.surface,
    borderRadius: YogaTheme.radius.lg,
    padding: 24,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
  },
  heroImg: { width: 200, height: 200 },
  title: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 26,
    color: '#FFFFFF',
    letterSpacing: -0.4,
    marginBottom: 12,
  },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: YogaTheme.radius.pill,
    backgroundColor: YogaTheme.surfaceMuted,
  },
  tagTransition: { backgroundColor: 'rgba(30, 107, 87, 0.2)' },
  tagText: { fontSize: 12, fontWeight: '700', color: YogaTheme.textSecondary },
  section: {
    fontSize: 12,
    fontWeight: '700',
    color: YogaTheme.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 8,
    marginTop: 8,
  },
  body: { fontSize: 16, color: YogaTheme.text, lineHeight: 24 },
  step: { fontSize: 15, color: YogaTheme.textSecondary, lineHeight: 22, marginBottom: 8 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: YogaTheme.radius.pill,
    backgroundColor: YogaTheme.surface,
    borderWidth: 1,
    borderColor: YogaTheme.border,
  },
  chipLabel: { fontSize: 13, fontWeight: '600', color: YogaTheme.accent },
})
