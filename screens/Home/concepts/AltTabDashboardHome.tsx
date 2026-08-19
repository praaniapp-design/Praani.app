import { useNavigation } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'
import * as Haptics from 'expo-haptics'
import React, { useState } from 'react'
import { Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import Svg, { Circle } from 'react-native-svg'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { DisplayFonts, HomeFonts } from '../../../constants/HomeTypography'
import { PraaniTheme } from '../../../constants/HomeStudioTheme'
import { Icon } from '../../../components/ui/Icon'
import { useHomeConceptNav } from '../../../hooks/useHomeConceptNav'
import type { HomeParamList } from '../../../types'
import { formatHomeDate } from '../../../utils/homeMoodPills'

type Props = {
  navigation: StackNavigationProp<HomeParamList, 'HomeScreen'>
}

// ── Concentric Rings Config ───────────────────────────────────────────────────
const RING_SIZE = 180
const STROKE_WIDTH = 12

// Outer ring
const R1 = (RING_SIZE - STROKE_WIDTH) / 2 // 84
const C1 = 2 * Math.PI * R1

// Middle ring
const R2 = R1 - STROKE_WIDTH - 4 // 68
const C2 = 2 * Math.PI * R2

// Inner ring
const R3 = R2 - STROKE_WIDTH - 4 // 52
const C3 = 2 * Math.PI * R3

// ── Types ──────────────────────────────────────────────────────────────────────
type TaskType = 'habit' | 'daily' | 'todo'
interface TaskItem {
  id: number
  type: TaskType
  label: string
  xp: string
  completed: boolean
}

interface TeamMember {
  id: string
  name: string
  avatar: string
  status: 'done' | 'pending' | 'broken'
}

export function AltTabDashboardHome({ navigation: _navigation }: Props): React.ReactElement {
  const insets = useSafeAreaInsets()
  const nav = useNavigation()
  const { openModality, openCheckIn, navigateMain } = useHomeConceptNav()

  const haptic = (style: 'light' | 'medium') => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(
        style === 'medium' ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light
      )
    }
  }

  // User State
  const firstName = 'Alex'
  const level = 'Lvl 6'
  const currentStreakDays = 12
  const weeklyWorkoutMinutes = 45
  const weeklyGoalMinutes = 90

  // Interactive Tasks State
  const [tasks, setTasks] = useState<TaskItem[]>([
    { id: 1, type: 'habit', label: 'Drink 2L Water', xp: '+10 XP', completed: true },
    { id: 2, type: 'habit', label: 'Postural Spine Check', xp: '+15 XP', completed: false },
    { id: 3, type: 'daily', label: '10-Min Desk Stretch', xp: '+25 XP', completed: false },
    { id: 4, type: 'daily', label: '3-Min Box Breathwork', xp: '+20 XP', completed: true },
    { id: 5, type: 'daily', label: 'Log Daily Energy State', xp: '+15 XP', completed: true },
    {
      id: 6,
      type: 'todo',
      label: 'Complete Weekly Team Challenge',
      xp: '+50 XP',
      completed: false,
    },
  ])

  // Team State
  const teamMembers: TeamMember[] = [
    { id: '1', name: 'Sarah M.', avatar: 'SM', status: 'done' },
    { id: '2', name: 'David K.', avatar: 'DK', status: 'done' },
    { id: '3', name: 'Elena R.', avatar: 'ER', status: 'pending' },
    { id: '4', name: 'Marcus T.', avatar: 'MT', status: 'broken' },
    { id: '5', name: 'Chloe W.', avatar: 'CW', status: 'done' },
  ]

  // Calculate Ring Progresses
  const completedDailiesCount = tasks.filter((t) => t.completed).length
  const totalTasksCount = tasks.length
  const taskPct = totalTasksCount > 0 ? completedDailiesCount / totalTasksCount : 0
  const workoutPct = Math.min(1, weeklyWorkoutMinutes / weeklyGoalMinutes)
  const streakPct = Math.min(1, currentStreakDays / 30) // 30 day max arc

  const toggleTask = (id: number) => {
    haptic('light')
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)))
  }

  // Module Index Data
  const modules = [
    { name: 'Workout', icon: 'body-outline', route: 'yoga' },
    { name: 'Meditate', icon: 'headset-outline', route: 'meditate' },
    { name: 'Breathe', icon: 'ellipse-outline', route: 'breathe' },
    { name: 'Nutrition', icon: 'leaf-outline', route: 'breathe' },
  ]

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 120, // Clean clearance above bottom tab bar!
          paddingHorizontal: 16,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── 1. HEADER BAR ────────────────────────────────────────── */}
        <View style={styles.headerBar}>
          <View style={styles.headerLeft}>
            <Text style={styles.dateLabel}>{formatHomeDate().toUpperCase()}</Text>
            <Text style={styles.greetingTitle}>
              Good evening, <Text style={styles.nameBold}>{firstName}</Text>
            </Text>
          </View>

          <TouchableOpacity style={styles.levelBadge} onPress={openCheckIn} activeOpacity={0.8}>
            <Text style={styles.levelText}>{level}</Text>
          </TouchableOpacity>
        </View>

        {/* ── 2. RING CLUSTER BLOCK (Replaces Hero Card) ──────────── */}
        <View style={styles.ringCard}>
          <View style={styles.ringSvgWrap}>
            <Svg width={RING_SIZE} height={RING_SIZE}>
              {/* Ring 1 (Outer - Daily Tasks - Emerald) */}
              <Circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={R1}
                stroke={PraaniTheme.border}
                strokeWidth={STROKE_WIDTH}
                fill="none"
              />
              <Circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={R1}
                stroke={PraaniTheme.primary}
                strokeWidth={STROKE_WIDTH}
                fill="none"
                strokeDasharray={`${C1} ${C1}`}
                strokeDashoffset={C1 * (1 - taskPct)}
                strokeLinecap="round"
                rotation={-90}
                origin={`${RING_SIZE / 2}, ${RING_SIZE / 2}`}
              />

              {/* Ring 2 (Middle - Weekly Workout - Royal Blue) */}
              <Circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={R2}
                stroke={PraaniTheme.border}
                strokeWidth={STROKE_WIDTH}
                fill="none"
              />
              <Circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={R2}
                stroke={PraaniTheme.primary}
                strokeWidth={STROKE_WIDTH}
                fill="none"
                strokeDasharray={`${C2} ${C2}`}
                strokeDashoffset={C2 * (1 - workoutPct)}
                strokeLinecap="round"
                rotation={-90}
                origin={`${RING_SIZE / 2}, ${RING_SIZE / 2}`}
              />

              {/* Ring 3 (Inner - Streak Arc - Amber) */}
              <Circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={R3}
                stroke={PraaniTheme.border}
                strokeWidth={STROKE_WIDTH}
                fill="none"
              />
              <Circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={R3}
                stroke={PraaniTheme.primary}
                strokeWidth={STROKE_WIDTH}
                fill="none"
                strokeDasharray={`${C3} ${C3}`}
                strokeDashoffset={C3 * (1 - streakPct)}
                strokeLinecap="round"
                rotation={-90}
                origin={`${RING_SIZE / 2}, ${RING_SIZE / 2}`}
              />
            </Svg>

            <View style={styles.ringCenterStat}>
              <Text style={styles.centerNum}>{Math.round(taskPct * 100)}%</Text>
              <Text style={styles.centerLabel}>Daily Score</Text>
            </View>
          </View>

          {/* 3 Stat Labels Row Below Rings */}
          <View style={styles.ringStatsRow}>
            <View style={styles.statCol}>
              <Text style={[styles.statNum, { color: PraaniTheme.primary }]}>
                {currentStreakDays}d
              </Text>
              <Text style={styles.statSub}>Streak</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statCol}>
              <Text style={[styles.statNum, { color: PraaniTheme.primary }]}>
                {completedDailiesCount}/{totalTasksCount}
              </Text>
              <Text style={styles.statSub}>Dailies</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statCol}>
              <Text style={[styles.statNum, { color: PraaniTheme.primary }]}>
                {weeklyWorkoutMinutes}m
              </Text>
              <Text style={styles.statSub}>This Week</Text>
            </View>
          </View>
        </View>

        {/* ── 3. TEAM STATUS STRIP ─────────────────────────────────── */}
        <View style={styles.teamSection}>
          <Text style={styles.sectionEyebrow}>ENGINEERING — TEAM RANK #3</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.teamScrollContent}
          >
            {teamMembers.map((member) => (
              <TouchableOpacity
                key={member.id}
                style={styles.teamMemberItem}
                onPress={() => {
                  haptic('light')
                  nav.navigate('Stats')
                }}
                activeOpacity={0.8}
              >
                <View style={styles.avatarWrap}>
                  <View style={styles.avatarCircle}>
                    <Text style={styles.avatarText}>{member.avatar}</Text>
                  </View>
                  <View
                    style={[
                      styles.statusDot,
                      member.status === 'done' && styles.dotGreen,
                      member.status === 'pending' && styles.dotGray,
                      member.status === 'broken' && styles.dotRed,
                    ]}
                  />
                </View>
                <Text style={styles.memberName} numberOfLines={1}>
                  {member.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* ── 4. TODAY'S TASK LIST (Vertical List) ────────────────── */}
        <View style={styles.tasksSection}>
          <Text style={styles.sectionHeaderTitle}>TODAY'S TASKS</Text>

          {/* HABITS Section */}
          <Text style={styles.taskCategoryHeader}>HABITS</Text>
          {tasks
            .filter((t) => t.type === 'habit')
            .map((task) => (
              <TouchableOpacity
                key={task.id}
                style={[styles.taskRow, task.completed && styles.taskRowCompleted]}
                onPress={() => toggleTask(task.id)}
                activeOpacity={0.8}
              >
                <View style={[styles.checkbox, task.completed && styles.checkboxDone]}>
                  {task.completed && (
                    <Icon name="checkmark-done-outline" size={14} color={PraaniTheme.card} />
                  )}
                </View>
                <Text style={[styles.taskLabel, task.completed && styles.taskLabelDone]}>
                  {task.label}
                </Text>
                <Text style={styles.taskXp}>{task.xp}</Text>
              </TouchableOpacity>
            ))}

          {/* DAILIES Section */}
          <Text style={styles.taskCategoryHeader}>DAILIES</Text>
          {tasks
            .filter((t) => t.type === 'daily')
            .map((task) => (
              <TouchableOpacity
                key={task.id}
                style={[styles.taskRow, task.completed && styles.taskRowCompleted]}
                onPress={() => toggleTask(task.id)}
                activeOpacity={0.8}
              >
                <View style={[styles.checkbox, task.completed && styles.checkboxDone]}>
                  {task.completed && (
                    <Icon name="checkmark-done-outline" size={14} color={PraaniTheme.card} />
                  )}
                </View>
                <Text style={[styles.taskLabel, task.completed && styles.taskLabelDone]}>
                  {task.label}
                </Text>
                <Text style={styles.taskXp}>{task.xp}</Text>
              </TouchableOpacity>
            ))}

          {/* TO-DOS Section */}
          <Text style={styles.taskCategoryHeader}>TO-DOS</Text>
          {tasks
            .filter((t) => t.type === 'todo')
            .map((task) => (
              <TouchableOpacity
                key={task.id}
                style={[styles.taskRow, task.completed && styles.taskRowCompleted]}
                onPress={() => toggleTask(task.id)}
                activeOpacity={0.8}
              >
                <View style={[styles.checkbox, task.completed && styles.checkboxDone]}>
                  {task.completed && (
                    <Icon name="checkmark-done-outline" size={14} color={PraaniTheme.card} />
                  )}
                </View>
                <Text style={[styles.taskLabel, task.completed && styles.taskLabelDone]}>
                  {task.label}
                </Text>
                <Text style={styles.taskXp}>{task.xp}</Text>
              </TouchableOpacity>
            ))}
        </View>

        {/* ── 5. EXPLORE ROW (Demoted Bottom List) ───────────────── */}
        <View style={styles.exploreSection}>
          <Text style={styles.sectionCategoryMuted}>EXPLORE MODULES</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.modulesScrollContent}
          >
            {modules.map((m, idx) => (
              <TouchableOpacity
                key={idx}
                style={styles.modulePill}
                onPress={() => {
                  haptic('light')
                  openModality(m.route)
                }}
                activeOpacity={0.8}
              >
                <Icon name={m.icon} size={15} color={PraaniTheme.ink} />
                <Text style={styles.moduleText}>{m.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Spacer to guarantee clearance above bottom navigation bar */}
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: PraaniTheme.canvas,
  },
  scroll: { flex: 1 },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  headerLeft: { flex: 1 },
  dateLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.4,
    color: PraaniTheme.sub,
  },
  greetingTitle: {
    fontFamily: DisplayFonts.regular,
    fontSize: 30,
    color: PraaniTheme.sub,
    letterSpacing: -0.4,
    marginTop: 2,
  },
  nameBold: {
    fontFamily: DisplayFonts.bold,
    color: PraaniTheme.ink,
  },
  levelBadge: {
    backgroundColor: PraaniTheme.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  levelText: {
    fontFamily: HomeFonts.bold,
    fontSize: 12,
    color: PraaniTheme.card,
  },
  ringCard: {
    backgroundColor: PraaniTheme.card,
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: PraaniTheme.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
      },
      android: { elevation: 1 },
      web: { boxShadow: '0 2px 10px rgba(26, 43, 37, 0.06)' },
      default: {},
    }),
  },
  ringSvgWrap: {
    position: 'relative',
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  ringCenterStat: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerNum: {
    fontFamily: DisplayFonts.bold,
    fontSize: 32,
    color: PraaniTheme.ink,
  },
  centerLabel: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    color: PraaniTheme.sub,
    marginTop: -4,
  },
  ringStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    width: '100%',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: PraaniTheme.border,
  },
  statCol: {
    alignItems: 'center',
  },
  statNum: {
    fontFamily: DisplayFonts.bold,
    fontSize: 20,
  },
  statSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    color: PraaniTheme.sub,
    marginTop: 1,
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: PraaniTheme.border,
  },
  teamSection: {
    marginBottom: 20,
  },
  sectionEyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.4,
    color: PraaniTheme.sub,
    marginBottom: 10,
  },
  teamScrollContent: {
    gap: 12,
    paddingRight: 8,
  },
  teamMemberItem: {
    alignItems: 'center',
    width: 60,
  },
  avatarWrap: {
    position: 'relative',
    marginBottom: 4,
  },
  avatarCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: PraaniTheme.primaryLight,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: HomeFonts.bold,
    fontSize: 12,
    color: PraaniTheme.sub,
  },
  statusDot: {
    position: 'absolute',
    right: -1,
    bottom: -1,
    width: 11,
    height: 11,
    borderRadius: 5.5,
    borderWidth: 2,
    borderColor: PraaniTheme.card,
  },
  dotGreen: { backgroundColor: PraaniTheme.primary },
  dotGray: { backgroundColor: PraaniTheme.muted },
  dotRed: { backgroundColor: PraaniTheme.sub },
  memberName: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    color: PraaniTheme.sub,
    textAlign: 'center',
  },
  tasksSection: {
    backgroundColor: PraaniTheme.card,
    borderRadius: 20,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
  },
  sectionHeaderTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.4,
    color: PraaniTheme.ink,
    marginBottom: 12,
  },
  taskCategoryHeader: {
    fontFamily: HomeFonts.bold,
    fontSize: 9,
    letterSpacing: 1.3,
    color: PraaniTheme.muted,
    marginTop: 10,
    marginBottom: 6,
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    height: 48,
    paddingHorizontal: 12,
    backgroundColor: PraaniTheme.card,
    borderRadius: 12,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
  },
  taskRowCompleted: {
    backgroundColor: PraaniTheme.primaryLight,
    borderColor: PraaniTheme.border,
    opacity: 0.65,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: PraaniTheme.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxDone: {
    backgroundColor: PraaniTheme.primary,
    borderColor: PraaniTheme.primary,
  },
  taskLabel: {
    flex: 1,
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: PraaniTheme.ink,
  },
  taskLabelDone: {
    textDecorationLine: 'line-through',
    color: PraaniTheme.sub,
  },
  taskXp: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    color: PraaniTheme.primary,
  },
  exploreSection: {
    marginBottom: 10,
  },
  sectionCategoryMuted: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.4,
    color: PraaniTheme.muted,
    marginBottom: 10,
  },
  modulesScrollContent: {
    gap: 10,
  },
  modulePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: PraaniTheme.card,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  moduleText: {
    fontFamily: HomeFonts.bold,
    fontSize: 12,
    color: PraaniTheme.ink,
  },
})
