/** Reads: every short article, grouped by topic. */
import { useNavigation } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'
import React, { useMemo, useState } from 'react'
import { StyleSheet, useWindowDimensions } from 'react-native'
import { PhotoRow, PhotoTile } from '../components/ds'
import { READS, readForNow, readMinutes, type ReadTopic } from '../content/reads'
import { NextShell, Pill, Rise, ui } from '../moment/next/components/ui'
import { qaNow } from '../moment/utils/qaNow'
import type { MainStackParamList } from '../types'

const TOPICS = [...new Set(READS.map((r) => r.topic))]

export function ReadsScreen(): React.ReactElement {
  const navigation = useNavigation<StackNavigationProp<MainStackParamList>>()
  const wide = useWindowDimensions().width >= 768
  const [topic, setTopic] = useState<ReadTopic | null>(null)
  const today = useMemo(() => readForNow(qaNow() ?? new Date()), [])
  const list = READS.filter((r) => (topic ? r.topic === topic : r.id !== today.id))
  const open = (readId: string) => navigation.navigate('Read', { readId })
  return (
    <NextShell
      eyebrow="Reads"
      title="Two minutes, one useful idea"
      sub="Short pieces for the working day. When we mention research, we show the source and its limits."
      back="Back"
      testID="reads-screen"
    >
      <Rise i={1} style={[ui.section, s.pills]}>
        <Pill label="All" on={!topic} onPress={() => setTopic(null)} />
        {TOPICS.map((t) => (
          <Pill key={t} label={t} on={topic === t} onPress={() => setTopic(t)} />
        ))}
      </Rise>
      {!topic ? (
        <Rise i={2} style={{ marginTop: 20 }}>
          <PhotoTile
            image={today.image}
            title={today.title}
            sub={today.dek}
            meta={`Today’s read · ${readMinutes(today)} min`}
            photoHeight={wide ? 300 : 190}
            onPress={() => open(today.id)}
            testID="read-today"
          />
        </Rise>
      ) : null}
      <Rise i={3} style={{ marginTop: 12 }}>
        {list.map((r, i) => (
          <PhotoRow
            key={r.id}
            image={r.image}
            title={r.title}
            sub={r.dek}
            meta={`${r.topic} · ${readMinutes(r)} min`}
            last={i === list.length - 1}
            onPress={() => open(r.id)}
            testID={`read-${r.id}`}
          />
        ))}
      </Rise>
    </NextShell>
  )
}

const s = StyleSheet.create({ pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 } })
