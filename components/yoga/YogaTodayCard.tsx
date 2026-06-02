import React from 'react'
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import YogaTheme from '../../constants/YogaTheme'
import { getYogaCourseCover, getYogaCourseById } from '../../data/yoga-data'
import { getPoseIllustration } from '../../data/yoga-pose-illustrations'
import type { LocalProgramDefinition } from '../../data/yoga-data'
import { nextUnlockedProgramDay, getProgramDayCourse } from '../../data/yoga-data'

type Props = {
  activeProgram: { id: string; completedDays: string[] } | null
  programDef: LocalProgramDefinition | null
  fallbackCourseId: string
  onContinueProgram: (courseId: string) => void
  onStartFallback: (courseId: string) => void
}

export const YogaTodayCard: React.FC<Props> = ({
  activeProgram,
  programDef,
  fallbackCourseId,
  onContinueProgram,
  onStartFallback,
}) => {
  if (activeProgram && programDef) {
    const nextDay = nextUnlockedProgramDay(programDef, activeProgram.completedDays)
    const dayDef = getProgramDayCourse(programDef, nextDay)
    const course = dayDef ? getYogaCourseById(dayDef.courseId) : undefined
    const cover =
      (course && getYogaCourseCover(course.id)) ??
      (course && getPoseIllustration(course.thumbnail_pose_slug))

    return (
      <View style={styles.card}>
        {cover ? <Image source={cover} style={styles.image} resizeMode="cover" /> : null}
        <View style={styles.body}>
          <Text style={styles.eyebrow}>TODAY · {programDef.name}</Text>
          <Text style={styles.title}>{dayDef?.title ?? `Day ${nextDay}`}</Text>
          {course ? (
            <Text style={styles.meta}>
              {course.duration_minutes} min · {course.level}
            </Text>
          ) : null}
          <TouchableOpacity
            style={styles.cta}
            onPress={() => dayDef && onContinueProgram(dayDef.courseId)}
            activeOpacity={0.88}
            accessibilityRole="button"
            accessibilityLabel={`Continue day ${nextDay}`}
          >
            <Text style={styles.ctaText}>Continue Day {nextDay}</Text>
            <Ionicons name="play" size={16} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>
    )
  }

  const course = getYogaCourseById(fallbackCourseId)
  const cover =
    getYogaCourseCover(fallbackCourseId) ??
    (course && getPoseIllustration(course.thumbnail_pose_slug))

  return (
    <View style={styles.card}>
      {cover ? <Image source={cover} style={styles.image} resizeMode="cover" /> : null}
      <View style={styles.body}>
        <Text style={styles.eyebrow}>TODAY</Text>
        <Text style={styles.title}>{course?.name ?? 'Morning class'}</Text>
        {course ? (
          <Text style={styles.meta}>
            {course.duration_minutes} min · {course.benefit_headline}
          </Text>
        ) : null}
        <TouchableOpacity
          style={styles.cta}
          onPress={() => onStartFallback(fallbackCourseId)}
          activeOpacity={0.88}
          accessibilityRole="button"
          accessibilityLabel="Start today's session"
        >
          <Text style={styles.ctaText}>Start session</Text>
          <Ionicons name="play" size={16} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: YogaTheme.spacing.lg,
    borderRadius: YogaTheme.radius.lg,
    overflow: 'hidden',
    backgroundColor: YogaTheme.cardBackground,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
    ...YogaTheme.shadows.card,
  },
  image: { width: '100%', height: 160 },
  body: { padding: YogaTheme.spacing.md },
  eyebrow: {
    fontSize: 11,
    fontWeight: '700',
    color: YogaTheme.accent,
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: YogaTheme.textPrimary,
    marginBottom: 4,
  },
  meta: {
    fontSize: 14,
    color: YogaTheme.textSecondary,
    lineHeight: 20,
    marginBottom: 14,
  },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: YogaTheme.accent,
    paddingVertical: 14,
    borderRadius: YogaTheme.radius.pill,
  },
  ctaText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
})
