import React from 'react'
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'
import { dailyFlowCardArt } from '../../data/dailyFlowCardArt'
import { Icon } from '../ui/Icon'
import type { IconName } from '../ui/Icon'
import type { DailyRoutineStep } from '../../data/resetProtocols'
import {
  modalityLabel,
  resolveStepDurationLabel,
  resolveStepMeta,
  resolveStepTitle,
} from '../../utils/dailyFlowTotals'

type Props = {
  steps: DailyRoutineStep[]
  onEdit: (index: number) => void
  onMove: (index: number, dir: -1 | 1) => void
  onRemove: (index: number) => void
  onDuplicate?: (index: number) => void
}

function modalityIcon(modality: DailyRoutineStep['modality']): IconName {
  switch (modality) {
    case 'breathe':
      return 'ellipse-outline'
    case 'yoga':
      return 'body-outline'
    case 'listen':
      return 'play-circle-outline'
    case 'walk':
      return 'walk-outline'
    case 'guided_video':
      return 'videocam-outline'
    default:
      return 'play-circle-outline'
  }
}

export function PathTimeline({ steps, onEdit, onMove, onRemove }: Props): React.ReactElement {
  if (steps.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyTitle}>Your path is empty</Text>
        <Text style={styles.emptyBody}>
          Add sessions to build a daily practice you will actually finish.
        </Text>
      </View>
    )
  }

  return (
    <View style={styles.list}>
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1
        const title = resolveStepTitle(step)
        const meta = resolveStepMeta(step)
        const duration = resolveStepDurationLabel(step)
        const kind = modalityLabel(step.modality)
        return (
          <View key={`${step.modality}-${index}-${title}`} style={styles.row}>
            <View style={styles.spine}>
              <View style={styles.num}>
                <Text style={styles.numText}>{index + 1}</Text>
              </View>
              {!isLast ? <View style={styles.line} /> : null}
            </View>

            <TouchableOpacity
              style={[styles.card, isLast && styles.cardLast]}
              onPress={() => onEdit(index)}
              accessibilityRole="button"
              accessibilityLabel={`Edit session ${index + 1}, ${kind}, ${title}`}
            >
              <View style={styles.cardBody}>
                <View style={styles.cardTop}>
                  <View style={styles.kindRow}>
                    <Icon
                      name={modalityIcon(step.modality)}
                      size={15}
                      color={HomeStudioTheme.leaf}
                    />
                    <Text style={styles.kind}>{kind}</Text>
                  </View>
                  <View style={styles.actions}>
                    <TouchableOpacity
                      onPress={() => onMove(index, -1)}
                      disabled={index === 0}
                      hitSlop={8}
                      accessibilityLabel="Move up"
                      style={styles.iconBtn}
                    >
                      <Icon
                        name="chevron-up"
                        size={16}
                        color={index === 0 ? PraaniTheme.muted : PraaniTheme.sub}
                      />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => onMove(index, 1)}
                      disabled={isLast}
                      hitSlop={8}
                      accessibilityLabel="Move down"
                      style={styles.iconBtn}
                    >
                      <Icon
                        name="chevron-down"
                        size={16}
                        color={isLast ? PraaniTheme.muted : PraaniTheme.sub}
                      />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => onRemove(index)}
                      hitSlop={8}
                      accessibilityLabel="Remove session"
                      style={styles.iconBtn}
                    >
                      <Icon name="trash-outline" size={15} color={HomeStudioTheme.textSecondary} />
                    </TouchableOpacity>
                  </View>
                </View>
                <Text style={styles.title} numberOfLines={2}>
                  {title}
                </Text>
                {meta ? (
                  <Text style={styles.meta} numberOfLines={1}>
                    {meta}
                  </Text>
                ) : null}
                <View style={styles.cardFoot}>
                  {duration ? (
                    <View style={styles.durationPill}>
                      <Text style={styles.durationText}>{duration}</Text>
                    </View>
                  ) : null}
                  <Text style={styles.editHint}>Tap to change</Text>
                  <Icon name="chevron-forward" size={13} color={HomeStudioTheme.leaf} />
                </View>
              </View>
              <Image
                source={dailyFlowCardArt(step)}
                style={styles.thumb}
                accessibilityIgnoresInvertColors
              />
            </TouchableOpacity>
          </View>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  list: {
    marginTop: 4,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  spine: {
    width: 28,
    alignItems: 'center',
  },
  num: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: HomeStudioTheme.leaf,
  },
  numText: {
    fontFamily: HomeFonts.bold,
    fontSize: 13,
    color: '#FFFFFF',
  },
  line: {
    width: 2,
    flex: 1,
    minHeight: 16,
    backgroundColor: 'rgba(143,209,168,0.28)',
    marginVertical: 4,
  },
  card: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#14231D',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: HomeStudioTheme.glassBorder,
    paddingVertical: 12,
    paddingLeft: 14,
    paddingRight: 12,
    marginBottom: 12,
    ...PraaniTheme.shadowCard,
  },
  cardBody: {
    flex: 1,
    minWidth: 0,
  },
  cardLast: {
    marginBottom: 0,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  kindRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  kind: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: HomeStudioTheme.leaf,
    letterSpacing: 0.3,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  iconBtn: {
    padding: 4,
  },
  title: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 17,
    color: PraaniTheme.ink,
    letterSpacing: -0.2,
  },
  meta: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HomeStudioTheme.textSecondary,
    marginTop: 2,
  },
  cardFoot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
  },
  durationPill: {
    borderWidth: 1,
    borderColor: HomeStudioTheme.accentLine,
    backgroundColor: HomeStudioTheme.accentWash,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  durationText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    color: HomeStudioTheme.leaf,
  },
  editHint: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: HomeStudioTheme.leaf,
  },
  thumb: {
    width: 76,
    height: 76,
    borderRadius: 16,
    backgroundColor: HomeStudioTheme.muted,
  },
  empty: {
    paddingVertical: 28,
    paddingHorizontal: 8,
  },
  emptyTitle: {
    fontFamily: DisplayFonts.bold,
    fontSize: 22,
    color: PraaniTheme.ink,
    letterSpacing: -0.3,
  },
  emptyBody: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HomeStudioTheme.textSecondary,
    lineHeight: 20,
    marginTop: 8,
  },
})
