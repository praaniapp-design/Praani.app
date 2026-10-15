/** Home program card: "Day N of 7 · Work Stress Reset" when enrolled, or the invite after a first reset. */
import React from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { HomeStudioTheme as T } from '../../../constants/HomeStudioTheme'
import type { Program } from '../../../moment/content/programs'
import { nextOpensLabel, type ProgramStatus } from '../../../moment/logic/programs'

export function homeProgramCopy(
  p: Program,
  st: ProgramStatus
): { eyebrow: string; title: string; sub: string; cta: string } {
  if (!st.enrolled) {
    return {
      eyebrow: `${p.days.length}-day course · about 2 min a day`,
      title: `Start the ${p.days.length}-day ${p.title}`,
      sub: p.goal,
      cta: 'Start Day 1',
    }
  }
  if (st.complete) {
    return {
      eyebrow: `${p.title} · complete`,
      title: 'All seven days done',
      sub: 'Every reset from it is in Explore.',
      cta: 'See it',
    }
  }
  const day = p.days[(st.current ?? 1) - 1]
  if (!st.openNow) {
    return {
      eyebrow: `Day ${st.doneCount} of ${p.days.length} done · ${p.title}`,
      title: `Tomorrow: ${day.title}`,
      sub:
        st.closedReason === 'later_today'
          ? `Opens today at ${nextOpensLabel(p).replace('tomorrow at ', '')}.`
          : `Opens ${nextOpensLabel(p)}.`,
      cta: 'View days',
    }
  }
  return {
    eyebrow: `Day ${st.current} of ${p.days.length} · ${p.title}`,
    title: day.title,
    sub: day.action,
    cta: `Begin Day ${st.current}`,
  }
}

export function HomeProgramCard({
  p,
  st,
  onPress,
  compact,
}: {
  p: Program
  st: ProgramStatus
  onPress: () => void
  compact?: boolean
}) {
  const c = homeProgramCopy(p, st)
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${c.eyebrow}. ${c.title}. ${c.cta}`}
      testID="home-program-card"
      style={({ pressed }) => [s.card, pressed && { transform: [{ scale: 0.988 }] }]}
    >
      <View style={s.top}>
        <Text style={s.eyebrow} numberOfLines={1}>
          {c.eyebrow}
        </Text>
      </View>
      <Text
        style={[s.title, compact && { fontSize: 18.5, lineHeight: 23 }]}
        numberOfLines={compact ? 1 : 2}
      >
        {c.title}
      </Text>
      {compact ? null : (
        <Text style={s.sub} numberOfLines={1}>
          {c.sub}
        </Text>
      )}
      <View style={s.bottom}>
        <View style={s.segs}>
          {p.days.map((d, i) => (
            <View
              key={d.n}
              style={[
                s.seg,
                st.states[i] === 'done' && s.segDone,
                st.states[i] === 'open' && st.enrolled && s.segOpen,
              ]}
            />
          ))}
        </View>
        <Text style={s.cta}>{c.cta} →</Text>
      </View>
    </Pressable>
  )
}

const s = StyleSheet.create({
  card: {
    marginHorizontal: 20,
    marginBottom: 10,
    paddingVertical: 15,
    paddingHorizontal: 18,
    borderRadius: 24,
    backgroundColor: '#14231D',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(220,235,225,.10)',
    ...(Platform.OS === 'web'
      ? ({
          boxShadow: '0 10px 28px rgba(0,0,0,0.08), inset 0 1px 0 rgba(238,243,238,0.06)',
        } as object)
      : {
          shadowColor: '#0B1411',
          shadowOpacity: 0.08,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 6 },
          elevation: 2,
        }),
  },
  top: { flexDirection: 'row' },
  eyebrow: {
    color: T.forest,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 10.5,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  title: {
    color: T.ink,
    fontFamily: 'Fraunces_400Regular',
    fontSize: 20,
    lineHeight: 25,
    letterSpacing: -0.4,
    marginTop: 6,
  },
  sub: {
    color: '#9DB0A6',
    fontFamily: 'Inter_500Medium',
    fontSize: 13.5,
    lineHeight: 19,
    marginTop: 4,
  },
  bottom: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12 },
  segs: { flex: 1, flexDirection: 'row', gap: 4 },
  seg: { flex: 1, height: 4, borderRadius: 2, backgroundColor: 'rgba(143,209,168,0.12)' },
  segDone: { backgroundColor: T.forest },
  segOpen: { backgroundColor: '#E9C98B' },
  cta: { color: T.forest, fontFamily: 'Inter_600SemiBold', fontSize: 13.5 },
})
