import React, { useMemo } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Svg, { Circle, Line, Polyline } from 'react-native-svg'
import { HomeFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'
import type { DailyCheckin } from '../../redux/moodSlice'
import { practiceDayKey } from '../../utils/practiceDayKey'

type Props = {
  checkins: DailyCheckin[]
  width?: number
  height?: number
}

function last7Days(): string[] {
  const out: string[] = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000)
    out.push(practiceDayKey(d))
  }
  return out
}

export function MoodTrendChart({ checkins, width = 320, height = 120 }: Props) {
  const days = useMemo(() => last7Days(), [])
  const byDate = useMemo(() => {
    const m = new Map(checkins.map((c) => [c.date, c]))
    return days.map((d) => m.get(d))
  }, [checkins, days])

  const hasData = byDate.some(Boolean)
  if (!hasData) {
    return null
  }

  const pad = 12
  const chartW = width - pad * 2
  const chartH = height - 28
  const moodPoints = byDate.map((c, i) => {
    const x = pad + (i / 6) * chartW
    const mood = c?.mood ?? 3
    const y = pad + chartH - ((mood - 1) / 4) * chartH
    return `${x},${y}`
  })
  const stressPoints = byDate.map((c, i) => {
    const x = pad + (i / 6) * chartW
    const stress = c?.stress ?? 5
    const y = pad + chartH - ((stress - 1) / 9) * chartH
    return `${x},${y}`
  })

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>7-day mood & stress</Text>
      <Svg width={width} height={height}>
        <Line
          x1={pad}
          y1={pad + chartH}
          x2={pad + chartW}
          y2={pad + chartH}
          stroke="rgba(255,255,255,0.12)"
          strokeWidth={1}
        />
        <Polyline
          points={moodPoints.join(' ')}
          fill="none"
          stroke={HomeStudioTheme.leaf}
          strokeWidth={2}
        />
        <Polyline
          points={stressPoints.join(' ')}
          fill="none"
          stroke={HomeStudioTheme.cream}
          strokeWidth={2}
          strokeDasharray="4 4"
        />
        {byDate.map((c, i) => {
          if (!c) {
            return null
          }
          const x = pad + (i / 6) * chartW
          const y = pad + chartH - ((c.mood - 1) / 4) * chartH
          return <Circle key={days[i]} cx={x} cy={y} r={4} fill={HomeStudioTheme.leaf} />
        })}
      </Svg>
      <View style={styles.legend}>
        <Text style={styles.legendItem}>— Mood</Text>
        <Text style={styles.legendItem}>--- Stress</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    padding: 16,
    marginBottom: 16,
  },
  label: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    color: HomeStudioTheme.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1.4,
    marginBottom: 8,
  },
  legend: { flexDirection: 'row', gap: 16, marginTop: 4 },
  legendItem: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    color: HomeStudioTheme.textMuted,
  },
})
