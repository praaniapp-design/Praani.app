import React from 'react'
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { StackNavigationProp } from '@react-navigation/stack'
import { HomeFonts } from '../../constants/HomeTypography'
import { ListenLibraryCopy } from '../../constants/ListenLibraryCopy'
import YogaTheme from '../../constants/YogaTheme'
import type { MainStackParamList } from '../../types'
import type { ListenEssentialsCatalog } from '../../types/listenEssentials'
import {
  getQuickEntrySession,
  type ListenQuickIntent,
} from '../../services/listen/listenEssentialsLoader'
import { playEssentialsSession } from '../../services/listen/playEssentialsSession'
import { displaySessionTitle } from '../../utils/displaySessionText'
import { Icon } from '../ui/Icon'

type Props = {
  catalog: ListenEssentialsCatalog
  navigation: StackNavigationProp<MainStackParamList>
}

type EntryConfig = {
  intent: ListenQuickIntent
  label: string
  icon: 'leaf-outline' | 'eye-outline' | 'moon-outline'
  highlight?: boolean
}

const ENTRIES: EntryConfig[] = [
  { intent: 'calm', label: 'Calm', icon: 'leaf-outline' },
  { intent: 'focus', label: 'Focus', icon: 'eye-outline' },
  { intent: 'sleep', label: 'Sleep', icon: 'moon-outline', highlight: true },
]

export const ListenQuickEntryRow: React.FC<Props> = ({ catalog, navigation }) => {
  const onPress = (intent: ListenQuickIntent) => {
    const session = getQuickEntrySession(catalog, intent)
    if (!session) {
      Alert.alert('Unable to play', 'This session is not available right now.')
      return
    }
    const result = playEssentialsSession(navigation, session)
    if (!result.ok) Alert.alert('Unable to play', result.message)
  }

  return (
    <View style={styles.root}>
      <Text style={styles.heading}>{ListenLibraryCopy.quickEntryHeading}</Text>
      <Text style={styles.sub}>{ListenLibraryCopy.quickEntrySub}</Text>
      <View style={styles.row}>
        {ENTRIES.map((entry) => {
          const session = getQuickEntrySession(catalog, entry.intent)
          if (!session) return null
          return (
            <TouchableOpacity
              key={entry.intent}
              style={[styles.card, entry.highlight && styles.cardHighlight]}
              onPress={() => onPress(entry.intent)}
              activeOpacity={0.88}
              accessibilityRole="button"
              accessibilityLabel={`${entry.label}, ${session.durationLabel}`}
            >
              <View style={[styles.iconWrap, entry.highlight && styles.iconWrapHighlight]}>
                <Icon
                  name={entry.icon}
                  size={22}
                  color={entry.highlight ? YogaTheme.accent : YogaTheme.textSecondary}
                />
              </View>
              <Text style={styles.label}>{entry.label}</Text>
              <Text style={styles.sessionTitle} numberOfLines={1}>
                {displaySessionTitle(session.title)}
              </Text>
              <Text style={styles.meta}>{session.durationLabel}</Text>
            </TouchableOpacity>
          )
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    paddingHorizontal: YogaTheme.spacing.lg,
    marginBottom: 20,
  },
  heading: {
    fontFamily: HomeFonts.bold,
    fontSize: 18,
    color: YogaTheme.text,
    marginBottom: 2,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: YogaTheme.textMuted,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  card: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderRadius: YogaTheme.radius.lg,
    backgroundColor: YogaTheme.surface,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
    alignItems: 'center',
  },
  cardHighlight: {
    borderColor: YogaTheme.accent,
    backgroundColor: YogaTheme.accentSoft,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: YogaTheme.canvas,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  iconWrapHighlight: {
    backgroundColor: '#fff',
  },
  label: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    color: YogaTheme.text,
    marginBottom: 2,
  },
  sessionTitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    color: YogaTheme.textSecondary,
    textAlign: 'center',
    marginBottom: 2,
  },
  meta: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    color: YogaTheme.accent,
  },
})
