/** One read: photo, text, a practice to try, and its sources. */
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'
import React, { useEffect, useRef } from 'react'
import { Image, Linking, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { BackLink } from '../components/common/BackLink'
import { Atmosphere, Button, Card, PhotoRow, PressScale, SectionHead, Text } from '../components/ds'
import Theme from '../constants/theme'
import { READ_BY_ID, READS, readMinutes } from '../content/reads'
import { HealthNote } from '../moment/next/components/Safety'
import type { MainStackParamList } from '../types'
import { goBackOrHome } from '../utils/navigateToMain'

const C = Theme.color

export function ReadScreen(): React.ReactElement {
  const navigation = useNavigation<StackNavigationProp<MainStackParamList, 'Read'>>()
  const { params } = useRoute<RouteProp<MainStackParamList, 'Read'>>()
  const insets = useSafeAreaInsets()
  const wide = useWindowDimensions().width >= 768
  const scroll = useRef<ScrollView>(null)
  const read = READ_BY_ID[params?.readId ?? '']
  useEffect(() => {
    if (!read) {
      navigation.replace('Reads')
    }
  }, [read, navigation])
  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false })
  }, [read?.id])
  if (!read) {
    return <View style={s.root} />
  }
  const more = READS.filter((r) => r.id !== read.id)
    .sort((a, b) => Number(b.topic === read.topic) - Number(a.topic === read.topic))
    .slice(0, 3)
  const go = navigation.navigate as unknown as (r: string, p?: object) => void
  return (
    <View style={s.root} testID={`read-screen-${read.id}`}>
      <Atmosphere />
      <ScrollView ref={scroll} contentContainerStyle={{ paddingBottom: insets.bottom + 56 }}>
        <View style={[s.col, { paddingTop: insets.top + 12 }]}>
          <BackLink label="Reads" onPress={() => goBackOrHome(navigation as never)} />
          <Image
            source={read.image}
            style={[s.photo, { height: wide ? 360 : 220 }]}
            resizeMode="cover"
            accessible={false}
          />
          <Text variant="eyebrow" tone="accent" style={{ marginTop: 22 }}>
            {read.topic} · {readMinutes(read)} min read
          </Text>
          <Text variant="display" style={{ marginTop: 10 }}>
            {read.title}
          </Text>
          <Text variant="body" tone="secondary" style={s.dek}>
            {read.dek}
          </Text>
          {read.body.map((b, i) => (
            <View key={i} style={{ marginTop: b.h ? 30 : 18 }}>
              {b.h ? (
                <Text variant="heading" accessibilityRole="header">
                  {b.h}
                </Text>
              ) : null}
              {b.p ? <Text style={[s.para, b.h ? { marginTop: 8 } : null]}>{b.p}</Text> : null}
              {b.steps?.map((x, k) => (
                <View key={x} style={s.step}>
                  <View style={s.num}>
                    <Text variant="caption" tone="accent" style={s.numText}>
                      {k + 1}
                    </Text>
                  </View>
                  <Text style={[s.para, { flex: 1 }]}>{x}</Text>
                </View>
              ))}
            </View>
          ))}
          <Card style={s.tryCard}>
            <Text variant="eyebrow" tone="accent">
              Put it to use
            </Text>
            <Button
              label={read.tryIt.label}
              onPress={() => go(read.tryIt.route, read.tryIt.params as object | undefined)}
              style={{ marginTop: 14 }}
              testID="read-try"
            />
          </Card>
          {read.sources.length ? (
            <View style={{ marginTop: 28 }} testID="read-sources">
              <Text variant="eyebrow" tone="secondary">
                {read.sources.length > 1 ? 'Sources' : 'Source'}
              </Text>
              {read.sources.map((x) => (
                <PressScale
                  key={x.url}
                  onPress={() => void Linking.openURL(x.url).catch(() => undefined)}
                  accessibilityRole="link"
                  accessibilityLabel={`${x.label}, opens in your browser`}
                  style={{ justifyContent: 'center' }}
                >
                  <Text variant="caption" tone="accent" style={{ textDecorationLine: 'underline' }}>
                    {x.label}
                  </Text>
                </PressScale>
              ))}
            </View>
          ) : null}
          <HealthNote />
          <View style={{ marginTop: 32 }}>
            <SectionHead title="Read next" />
            {more.map((r, i) => (
              <PhotoRow
                key={r.id}
                image={r.image}
                title={r.title}
                meta={`${r.topic} · ${readMinutes(r)} min`}
                last={i === more.length - 1}
                onPress={() => navigation.setParams({ readId: r.id })}
              />
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  )
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  col: { width: '100%', maxWidth: 680, alignSelf: 'center', paddingHorizontal: 24 },
  photo: { width: '100%', borderRadius: 24, marginTop: 8 },
  dek: { marginTop: 12, fontSize: 18, lineHeight: 27 },
  para: { fontSize: 17, lineHeight: 28 },
  step: { flexDirection: 'row', gap: 14, marginTop: 12 },
  num: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: C.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numText: { fontFamily: Theme.fonts.textSemiBold },
  tryCard: { marginTop: 36, padding: 20 },
})
