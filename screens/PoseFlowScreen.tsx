/** A Praani flow before you start: what it is for, every pose in order, then the session player. */
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'
import React, { useEffect } from 'react'
import { Image, StyleSheet, useWindowDimensions, View } from 'react-native'
import { useSelector } from 'react-redux'
import { Button, SectionHead, Text } from '../components/ds'
import { PoseIllustration } from '../components/yoga/PoseIllustration'
import Theme from '../constants/theme'
import { getPoseBySlug } from '../data/yoga-data'
import { flowMinutes, POSE_FLOW_BY_ID } from '../data/yoga/poseFlows'
import { useContentAccess } from '../hooks/useContentAccess'
import { NextShell, Rise, ui } from '../moment/next/components/ui'
import type { RootState } from '../redux/store'
import { canAccessCustomYogaSession } from '../services/billing/contentAccess'
import type { MainStackParamList } from '../types'

const C = Theme.color

function holdLabel(sec: number): string {
  if (sec < 60) {
    return `${sec} sec`
  }
  return sec % 60 ? `${Math.floor(sec / 60)} min ${sec % 60} sec` : `${sec / 60} min`
}

export function PoseFlowScreen(): React.ReactElement {
  const navigation = useNavigation<StackNavigationProp<MainStackParamList, 'PoseFlow'>>()
  const { params } = useRoute<RouteProp<MainStackParamList, 'PoseFlow'>>()
  const wide = useWindowDimensions().width >= 768
  const { tryCustomYogaSession } = useContentAccess()
  const member = useSelector((st: RootState) => canAccessCustomYogaSession(st))
  const flow = POSE_FLOW_BY_ID[params?.flowId ?? '']
  useEffect(() => {
    if (!flow) {
      navigation.replace('YogaBrowse')
    }
  }, [flow, navigation])
  if (!flow) {
    return <View style={{ flex: 1, backgroundColor: C.bg }} />
  }
  const open = flow.free || member
  const start = () => {
    if (!flow.free && !tryCustomYogaSession()) {
      return
    }
    navigation.navigate('GuidedSession', {
      customSession: {
        flowId: flow.id,
        sequence: flow.poses,
        restBetweenPoses: flow.rest,
        colorAccent: C.accent,
        title: flow.title,
        durationMinutes: flowMinutes(flow),
      },
    })
  }
  return (
    <NextShell title="" back="Yoga" testID={`flow-${flow.id}`}>
      <Rise i={0}>
        <Image
          source={flow.image}
          style={[s.photo, { height: wide ? 340 : 230 }]}
          resizeMode="cover"
          accessible={false}
        />
        <Text variant="eyebrow" tone="accent" style={{ marginTop: 20 }}>
          {flow.when}
        </Text>
        <Text variant="display" style={{ marginTop: 8 }}>
          {flow.title}
        </Text>
        <Text variant="body" tone="secondary" style={{ marginTop: 8 }}>
          {flow.line}
        </Text>
        <Text variant="caption" tone="secondary" style={{ marginTop: 10 }}>
          About {flowMinutes(flow)} min · {flow.poses.length} poses · Beginner · On-screen cues, no
          voice
        </Text>
        <Button
          label={open ? 'Start flow' : 'Unlock with membership'}
          play={open}
          onPress={start}
          style={{ marginTop: 20 }}
          testID="flow-start"
        />
      </Rise>
      <Rise i={1} style={ui.section}>
        <SectionHead title="The poses" sub="Move slowly. Skip anything that hurts." />
        {flow.poses.map((x, i) => (
          <View key={`${x.pose_slug}-${i}`} style={[s.row, i < flow.poses.length - 1 && s.line]}>
            <View style={s.art}>
              <PoseIllustration poseSlug={x.pose_slug} style={s.artImg} />
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="heading" style={{ fontSize: 17, lineHeight: 22 }}>
                {getPoseBySlug(x.pose_slug)?.english_name ?? x.pose_slug}
              </Text>
              <Text variant="caption" tone="secondary" style={{ marginTop: 2 }}>
                {holdLabel(x.duration_seconds)}
                {x.transition_note ? ` · ${x.transition_note}` : ''}
              </Text>
            </View>
          </View>
        ))}
      </Rise>
    </NextShell>
  )
}

const s = StyleSheet.create({
  photo: { width: '100%', borderRadius: 24 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12 },
  line: { borderBottomWidth: 1, borderBottomColor: C.hairline },
  art: {
    width: 76,
    height: 76,
    borderRadius: 16,
    backgroundColor: C.elevated,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  artImg: { width: 68, height: 68 },
})
