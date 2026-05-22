import * as React from 'react'
import { StyleSheet, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Card, Title, Paragraph } from 'react-native-paper'
import { AntDesign as Icon } from '@expo/vector-icons'

import { HomeFonts } from '../../constants/HomeTypography'
import YogaTheme from '../../constants/YogaTheme'
import useColorScheme from '../../hooks/useColorScheme'
import Calendar from './Calendar'
import { useAppSelector, useMinutesToStatsTime, useMsToMinutes, useQuote } from '../../hooks'
import { selectStreak, selectTotalDuration, selectTotalSessions } from '../../redux/selectors'
import ManualEntry from './ManualEntry'
import { useThemeColor } from '../../components'

export default function StatsScreen() {
  //Component key will redraw calendars color switch issue.
  const colorScheme = useColorScheme()
  const totalSessions = useAppSelector(selectTotalSessions)
  const totalDuration = useAppSelector(selectTotalDuration)
  const streak = useAppSelector(selectStreak)
  const totalMinutes = useMsToMinutes(totalDuration)
  const listenedStat = useMinutesToStatsTime(totalMinutes)
  const primary = useThemeColor({}, 'primary')
  const [manualEntryTimestamp, setManualEntryTimestamp] = React.useState<number>()
  const { quote, author } = useQuote()

  return (
    <>
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <Text style={styles.title}>Progress</Text>
          <Text style={styles.subtitle}>Streaks, sessions, and your practice calendar</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.cards}>
            <Card style={styles.card}>
              <Card.Content style={styles.cardContent}>
                <Icon name={'Trophy' as never} style={styles.icon} size={30} color={primary} />
                <Paragraph>Current Streak</Paragraph>
                <Title>
                  {streak} day{streak === 1 ? '' : 's'}
                </Title>
              </Card.Content>
            </Card>
            <Card style={styles.card}>
              <Card.Content style={styles.cardContent}>
                <Icon name="calendar" style={styles.icon} size={30} color={primary} />
                <Paragraph>Total Sessions</Paragraph>
                <Title>
                  {totalSessions} session{totalSessions === 1 ? '' : 's'}
                </Title>
              </Card.Content>
            </Card>
            <Card style={styles.card}>
              <Card.Content style={styles.cardContent}>
                <Icon
                  name={'clockcircleo' as never}
                  style={styles.icon}
                  size={30}
                  color={primary}
                />
                <Paragraph>Time Meditating</Paragraph>
                <Title>{listenedStat}</Title>
              </Card.Content>
            </Card>
          </ScrollView>
          <Calendar key={colorScheme} setManualEntryTimestamp={setManualEntryTimestamp} />
          <View style={styles.quoteContainer}>
            <Card style={styles.quoteCard}>
              <Card.Content style={styles.cardContent}>
                <Paragraph>{author}</Paragraph>
                <Title style={styles.quoteTitle}>{quote}</Title>
              </Card.Content>
            </Card>
          </View>
        </ScrollView>
      </SafeAreaView>
      <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
        <ManualEntry
          timestamp={manualEntryTimestamp}
          onDismiss={() => setManualEntryTimestamp(undefined)}
        />
      </View>
    </>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#FAFCFF',
  },
  scroll: {
    paddingHorizontal: YogaTheme.spacing.lg,
    paddingBottom: 32,
  },
  title: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 30,
    color: YogaTheme.text,
    letterSpacing: -0.8,
    marginTop: 8,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: YogaTheme.textSecondary,
    marginTop: 4,
    marginBottom: 16,
  },
  cards: {
    marginBottom: 30,
  },
  card: {
    width: 150,
    marginRight: 10,
    textAlign: 'center',
  },
  quoteContainer: { marginRight: 10, marginBottom: 30 },
  quoteCard: {
    width: '100%',
  },
  quoteTitle: {
    textAlign: 'center',
  },
  cardContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    marginBottom: 10,
  },
})
