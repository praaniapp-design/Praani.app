import * as React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { StackNavigationProp } from '@react-navigation/stack'
import { HabitGlassCard } from '../../components/habits/HabitGlassCard'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { HeaderBackButton } from '../../components/ui/HeaderBackButton'
import { Icon } from '../../components/ui/Icon'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { ProductCopy } from '../../constants/ProductCopy'
import { webMaxWidth } from '../../constants/responsive'
import { useAppDispatch } from '../../hooks'
import { resetHabits } from '../../redux/habitsSlice'
import { resetJourneys } from '../../redux/journeySlice'
import { reset } from '../../redux/meditationSlice'
import { resetYoga } from '../../redux/yogaSlice'
import type { ProfileParamList } from '../../types'

const P = ProductCopy.profile

type Props = {
  navigation: StackNavigationProp<ProfileParamList, 'ManageDataScreen'>
}

type Pending = 'yoga' | 'all' | null

export default function ManageDataScreen({ navigation }: Props): React.ReactElement {
  const dispatch = useAppDispatch()
  const [pending, setPending] = React.useState<Pending>(null)

  const run = () => {
    const action = pending
    setPending(null)
    if (action === 'yoga') {
      dispatch(resetYoga())
      return
    }
    if (action === 'all') {
      dispatch(reset())
      dispatch(resetYoga())
      dispatch(resetJourneys())
      dispatch(resetHabits())
    }
  }

  const copy =
    pending === 'yoga'
      ? {
          title: P.clearYoga,
          message: P.clearYogaConfirm,
          confirmLabel: P.clearYoga,
        }
      : {
          title: P.clearAll,
          message: P.clearAllConfirm,
          confirmLabel: P.clearAll,
        }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={[styles.shell, webMaxWidth()]}>
        <HeaderBackButton onPress={() => navigation.goBack()} color={PraaniTheme.ink} />
        <Text style={styles.title}>{P.manageData}</Text>
        <Text style={styles.subtitle}>{P.manageDataSubtitle}</Text>
        <Text style={styles.body}>{P.manageDataBody}</Text>
        <HabitGlassCard style={styles.card}>
          <Pressable
            style={styles.row}
            onPress={() => setPending('yoga')}
            accessibilityRole="button"
          >
            <View style={styles.icon}>
              <Icon name="leaf-outline" size={18} color={PraaniTheme.danger} />
            </View>
            <Text style={styles.rowTitle}>{P.clearYoga}</Text>
          </Pressable>
          <Pressable
            style={[styles.row, styles.rowLast]}
            onPress={() => setPending('all')}
            accessibilityRole="button"
          >
            <View style={styles.icon}>
              <Icon name="trash-outline" size={18} color={PraaniTheme.danger} />
            </View>
            <Text style={styles.rowTitle}>{P.clearAll}</Text>
          </Pressable>
        </HabitGlassCard>
      </View>
      <ConfirmDialog
        visible={pending != null}
        title={copy.title}
        message={copy.message}
        confirmLabel={copy.confirmLabel}
        destructive
        onCancel={() => setPending(null)}
        onConfirm={run}
      />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: PraaniTheme.canvas },
  shell: { flex: 1, paddingHorizontal: PraaniTheme.spacing.xl, paddingTop: 4 },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: PraaniTheme.type.display.fontSize,
    lineHeight: PraaniTheme.type.display.lineHeight,
    color: PraaniTheme.ink,
    letterSpacing: -0.6,
    marginTop: 8,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: PraaniTheme.type.body.fontSize,
    lineHeight: PraaniTheme.type.body.lineHeight,
    color: PraaniTheme.sub,
    marginTop: 4,
    marginBottom: PraaniTheme.spacing.md,
  },
  body: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: PraaniTheme.sub,
    marginBottom: PraaniTheme.spacing.xl,
  },
  card: { paddingHorizontal: 4, paddingVertical: 4 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: PraaniTheme.border,
  },
  rowLast: { borderBottomWidth: 0 },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: PraaniTheme.dangerSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: PraaniTheme.ink,
  },
})
