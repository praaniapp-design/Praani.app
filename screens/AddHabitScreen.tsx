import * as Haptics from 'expo-haptics'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useMemo, useState } from 'react'
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  KeyboardAvoidingView,
} from 'react-native'
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'
import type { StackNavigationProp } from '@react-navigation/stack'
import { HabitGlassCard } from '../components/habits/HabitGlassCard'
import { HabitIconWell } from '../components/habits/HabitIconWell'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import { Icon } from '../components/ui/Icon'
import { ScreenScrollView } from '../components/ScreenScrollView'
import { HabitTheme, HABIT_COLOR_MAP } from '../constants/HabitTheme'
import { HomeStudioTheme } from '../constants/HomeStudioTheme'
import { HomeFonts } from '../constants/HomeTypography'
import { HABIT_COLOR_OPTIONS, HABIT_ICON_OPTIONS, HABIT_PRESETS } from '../data/habitPresets'
import { useAppDispatch } from '../hooks/useAppDispatch'
import { useAppSelector } from '../hooks/useAppSelector'
import { addHabit } from '../redux/habitsSlice'
import type { HabitColorKey, HabitIconId } from '../redux/habitsSlice'
import type { MainStackParamList } from '../types'
import { goBackOrHome } from '../utils/navigateToMain'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'AddHabit'>
}

export function AddHabitScreen({ navigation }: Props): React.ReactElement {
  const insets = useSafeAreaInsets()
  const dispatch = useAppDispatch()
  const habits = useAppSelector((s) => s.habits?.habits ?? [])

  const addedPresetIds = useMemo(
    () => new Set(habits.filter((h) => !h.archived && h.presetId).map((h) => h.presetId!)),
    [habits]
  )

  const [title, setTitle] = useState('')
  const [icon, setIcon] = useState<HabitIconId>('leaf-outline')
  const [colorKey, setColorKey] = useState<HabitColorKey>('accent')
  const [inputFocused, setInputFocused] = useState(false)

  const previewColor = HABIT_COLOR_MAP[colorKey]
  const canCreate = title.trim().length > 0

  const tap = () => {
    if (Platform.OS !== 'web') {
      void Haptics.selectionAsync()
    }
  }

  const addPreset = (presetId: string) => {
    const preset = HABIT_PRESETS.find((p) => p.id === presetId)
    if (!preset || addedPresetIds.has(presetId)) {
      return
    }
    tap()
    if (Platform.OS !== 'web') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    }
    dispatch(
      addHabit({
        title: preset.title,
        icon: preset.icon,
        colorKey: preset.colorKey,
        presetId: preset.id,
      })
    )
    goBackOrHome(navigation)
  }

  const createCustom = () => {
    const trimmed = title.trim()
    if (!trimmed) {
      return
    }
    tap()
    if (Platform.OS !== 'web') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    }
    dispatch(addHabit({ title: trimmed, icon, colorKey }))
    goBackOrHome(navigation)
  }

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[HabitTheme.bgElevated, HabitTheme.bg, HabitTheme.bg]}
        locations={[0, 0.35, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={insets.top}
        >
          <View style={styles.topBar}>
            <HeaderBackButton onPress={() => goBackOrHome(navigation)} color={HabitTheme.text} />
            <Pressable
              onPress={() => goBackOrHome(navigation)}
              hitSlop={10}
              style={styles.closeChip}
            >
              <Text style={styles.closeText}>Close</Text>
            </Pressable>
          </View>

          <ScreenScrollView
            contentContainerStyle={[styles.scroll, { paddingBottom: 108 + insets.bottom }]}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={styles.kicker}>HABITS</Text>
            <Text style={styles.heroTitle}>Build a habit</Text>
            <Text style={styles.heroSub}>
              Start with a suggested practice, or design one that fits your day.
            </Text>

            <Text style={styles.sectionLabel}>Suggested</Text>
            <HabitGlassCard style={styles.suggestCard}>
              {HABIT_PRESETS.map((preset, index) => {
                const added = addedPresetIds.has(preset.id)
                const color = HABIT_COLOR_MAP[preset.colorKey]
                const isLast = index === HABIT_PRESETS.length - 1
                return (
                  <Pressable
                    key={preset.id}
                    onPress={() => addPreset(preset.id)}
                    disabled={added}
                    style={({ pressed }) => [
                      styles.suggestRow,
                      !isLast && styles.suggestDivider,
                      pressed && !added && styles.rowPressed,
                      added && styles.suggestRowAdded,
                    ]}
                    accessibilityRole="button"
                    accessibilityState={{ disabled: added }}
                    accessibilityLabel={
                      added ? `${preset.title}, already added` : `Add ${preset.title}`
                    }
                  >
                    <HabitIconWell name={preset.icon} color={color} size={46} muted={added} />
                    <View style={styles.suggestMeta}>
                      <Text style={[styles.suggestTitle, added && styles.muted]} numberOfLines={1}>
                        {preset.title}
                      </Text>
                      <Text style={styles.suggestSub} numberOfLines={2}>
                        {added ? 'Already in your list' : preset.subtitle}
                      </Text>
                    </View>
                    <View style={[styles.actionOrb, added && styles.actionOrbDone]}>
                      <Icon
                        name={added ? 'checkmark' : 'chevron-forward'}
                        size={added ? 14 : 16}
                        color={added ? HomeStudioTheme.ink : HabitTheme.textSecondary}
                      />
                    </View>
                  </Pressable>
                )
              })}
            </HabitGlassCard>

            <View style={styles.orRow}>
              <View style={styles.orLine} />
              <Text style={styles.orText}>or create your own</Text>
              <View style={styles.orLine} />
            </View>

            <HabitGlassCard style={styles.formCard} accentEdge>
              <Text style={styles.previewLabel}>Preview</Text>
              <View style={styles.previewRow}>
                <HabitIconWell name={icon} color={previewColor} size={56} />
                <View style={styles.previewMeta}>
                  <Text style={styles.previewTitle} numberOfLines={1}>
                    {title.trim() || 'Your habit'}
                  </Text>
                  <Text style={styles.previewSub}>Shown on your daily list</Text>
                </View>
              </View>

              <Text style={styles.fieldLabel}>Name</Text>
              <View style={[styles.inputShell, inputFocused && styles.inputShellFocused]}>
                <TextInput
                  value={title}
                  onChangeText={setTitle}
                  placeholder="e.g. Evening walk"
                  placeholderTextColor={HabitTheme.textMuted}
                  style={styles.input}
                  maxLength={40}
                  autoCapitalize="sentences"
                  returnKeyType="done"
                  onFocus={() => setInputFocused(true)}
                  onBlur={() => setInputFocused(false)}
                />
              </View>

              <Text style={[styles.fieldLabel, styles.fieldSpaced]}>Icon</Text>
              <View style={styles.pickerRow}>
                {HABIT_ICON_OPTIONS.map((opt) => {
                  const selected = opt === icon
                  return (
                    <Pressable
                      key={opt}
                      onPress={() => {
                        tap()
                        setIcon(opt)
                      }}
                      style={[styles.iconPick, selected && styles.iconPickOn]}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      aria-pressed={selected}
                      accessibilityLabel={`Icon ${opt.replace(/-outline$/, '').replace(/-/g, ' ')}`}
                    >
                      <Icon
                        name={opt}
                        size={20}
                        color={selected ? HabitTheme.accent : HabitTheme.textMuted}
                      />
                    </Pressable>
                  )
                })}
              </View>

              <Text style={[styles.fieldLabel, styles.fieldSpaced]}>Accent</Text>
              <View style={styles.pickerRow}>
                {HABIT_COLOR_OPTIONS.map((key) => {
                  const selected = key === colorKey
                  const color = HABIT_COLOR_MAP[key]
                  return (
                    <Pressable
                      key={key}
                      onPress={() => {
                        tap()
                        setColorKey(key)
                      }}
                      style={[styles.colorRing, selected && styles.colorRingOn]}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      aria-pressed={selected}
                      accessibilityLabel={`Color ${key}`}
                    >
                      <View style={[styles.colorDot, { backgroundColor: color }]} />
                    </Pressable>
                  )
                })}
              </View>
            </HabitGlassCard>
          </ScreenScrollView>

          <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 14) }]}>
            <LinearGradient
              colors={['rgba(16,48,36,0)', 'rgba(11,20,17,0.92)', HabitTheme.bg]}
              style={styles.footerFade}
              pointerEvents="none"
            />
            <Pressable
              onPress={createCustom}
              disabled={!canCreate}
              style={({ pressed }) => [
                styles.createBtn,
                !canCreate && styles.createBtnDisabled,
                pressed && canCreate && styles.createBtnPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Create habit"
              accessibilityState={{ disabled: !canCreate }}
            >
              <LinearGradient
                colors={
                  canCreate
                    ? HomeStudioTheme.playGradient
                    : [HomeStudioTheme.forestDeep, HomeStudioTheme.forestDeep]
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.createBtnFill}
              >
                <Text style={[styles.createBtnText, !canCreate && styles.createBtnTextOff]}>
                  Create habit
                </Text>
              </LinearGradient>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: HabitTheme.bg },
  safe: { flex: 1 },
  flex: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingRight: 16,
  },
  closeChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: HabitTheme.card,
    borderWidth: 1,
    borderColor: HabitTheme.cardBorder,
  },
  closeText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: HabitTheme.textSecondary,
  },
  scroll: { paddingHorizontal: 20 },
  kicker: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.6,
    color: HabitTheme.accent,
    marginTop: 8,
  },
  heroTitle: {
    fontFamily: 'Fraunces_400Regular',
    fontSize: 34,
    color: HabitTheme.text,
    letterSpacing: -0.8,
    marginTop: 6,
  },
  heroSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: HabitTheme.textSecondary,
    lineHeight: 22,
    marginTop: 8,
    marginBottom: 28,
    maxWidth: 340,
  },
  sectionLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    letterSpacing: 0.4,
    color: HabitTheme.textMuted,
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  suggestCard: {
    paddingVertical: 4,
  },
  suggestRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  suggestDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: HabitTheme.hairline,
  },
  suggestRowAdded: { opacity: 0.72 },
  rowPressed: { backgroundColor: HabitTheme.bgElevated },
  suggestMeta: { flex: 1 },
  suggestTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 16,
    color: HabitTheme.text,
    letterSpacing: -0.2,
  },
  suggestSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HabitTheme.textMuted,
    lineHeight: 18,
    marginTop: 2,
  },
  muted: { color: HabitTheme.textMuted },
  actionOrb: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: HabitTheme.bgElevated,
    borderWidth: 1,
    borderColor: HabitTheme.cardBorder,
  },
  actionOrbDone: {
    backgroundColor: HabitTheme.accent,
    borderColor: HabitTheme.accent,
  },
  orRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 26,
  },
  orLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: HabitTheme.cardBorderStrong,
  },
  orText: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HabitTheme.textMuted,
    letterSpacing: 0.2,
  },
  formCard: {
    padding: 20,
  },
  previewLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.3,
    color: HabitTheme.textMuted,
    marginBottom: 12,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 22,
    paddingBottom: 18,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: HabitTheme.hairline,
  },
  previewMeta: { flex: 1 },
  previewTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 18,
    color: HabitTheme.text,
    letterSpacing: -0.3,
  },
  previewSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HabitTheme.textMuted,
    marginTop: 3,
  },
  fieldLabel: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: HabitTheme.textSecondary,
    marginBottom: 10,
  },
  fieldSpaced: { marginTop: 20 },
  inputShell: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: HabitTheme.cardBorder,
    backgroundColor: HabitTheme.bgElevated,
  },
  inputShellFocused: {
    borderColor: HabitTheme.accentGlow,
    backgroundColor: HabitTheme.accentSoft,
  },
  input: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontFamily: HomeFonts.medium,
    fontSize: 16,
    color: HabitTheme.text,
  },
  pickerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  iconPick: {
    width: 46,
    height: 46,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: HabitTheme.cardBorder,
    backgroundColor: HabitTheme.bgElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPickOn: {
    borderColor: HabitTheme.accent,
    backgroundColor: HabitTheme.accentSoft,
  },
  colorRing: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorRingOn: {
    borderColor: HabitTheme.accent,
  },
  colorDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 20,
    paddingTop: 28,
  },
  footerFade: {
    ...StyleSheet.absoluteFillObject,
  },
  createBtn: {
    borderRadius: 18,
    overflow: 'hidden',
  },
  createBtnFill: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createBtnDisabled: { opacity: 1 },
  createBtnPressed: { opacity: 0.92, transform: [{ scale: 0.985 }] },
  createBtnText: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: HomeStudioTheme.ink,
    letterSpacing: -0.2,
  },
  createBtnTextOff: {
    color: HabitTheme.textMuted,
  },
})
