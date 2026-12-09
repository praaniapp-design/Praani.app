/**
 * You → Manage data. Download everything (JSON + check-ins CSV), clear this phone, or delete the
 * account. Payment records are kept by the server only where the law requires.
 */
import * as React from 'react'
import { useNavigation } from '@react-navigation/native'
import { Alert, Platform, StyleSheet, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { Button, PressScale, Text } from '../../components/ds'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import Theme from '../../constants/theme'
import { ProductCopy } from '../../constants/ProductCopy'
import { useAppDispatch, useAppSelector } from '../../hooks'
import { Panel } from '../../moment/next/components/kit'
import { NextShell, Rise, ui } from '../../moment/next/components/ui'
import { clearSelfChecks } from '../../moment/next/state/nextStore'
import { resetHabits } from '../../redux/habitsSlice'
import { resetJourneys } from '../../redux/journeySlice'
import { reset } from '../../redux/meditationSlice'
import { resetYoga } from '../../redux/yogaSlice'
import { requestAccountDeletion } from '../../services/account/deleteAccount'
import { DELETE_ACCOUNT_FN } from '../../services/billing/backendCompat'
import { logoutToWelcome } from '../../services/billing/sessionLogout'
import { getSupabase } from '../../services/billing/supabase'
import { deleteLocalPracticeData } from '../../services/data/deleteLocalData'
import { downloadMyData } from '../../services/data/exportMyData'
import { buildDeleteRequestMailto } from '../../services/support/supportRequests'

const P = ProductCopy.profile
const C = Theme.color
type Pending = 'yoga' | 'all' | null

function Row({
  icon,
  title,
  sub,
  onPress,
  danger,
  testID,
}: {
  icon: string
  title: string
  sub: string
  onPress: () => void
  danger?: boolean
  testID?: string
}) {
  return (
    <PressScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${sub}`}
      testID={testID}
      style={s.row}
    >
      <View
        style={[
          s.icon,
          danger && {
            backgroundColor: 'rgba(242,160,151,0.12)',
            borderColor: 'rgba(242,160,151,0.3)',
          },
        ]}
      >
        <Svg width={20} height={20} viewBox="0 0 24 24">
          <Path
            d={icon}
            stroke={danger ? C.danger : C.accent}
            strokeWidth={1.7}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </View>
      <View style={{ flex: 1 }}>
        <Text
          variant="body"
          style={{ fontFamily: Theme.fonts.textSemiBold, color: danger ? C.danger : C.textPrimary }}
        >
          {title}
        </Text>
        <Text variant="caption" tone="secondary" style={{ marginTop: 2 }}>
          {sub}
        </Text>
      </View>
    </PressScale>
  )
}

export default function ManageDataScreen(): React.ReactElement {
  const navigation = useNavigation()
  const dispatch = useAppDispatch()
  const signedIn = useAppSelector((st) => Boolean(st.billing?.isPhoneVerified))
  const [pending, setPending] = React.useState<Pending>(null)
  const [msg, setMsg] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState(false)

  const run = () => {
    const action = pending
    setPending(null)
    if (action === 'yoga') dispatch(resetYoga())
    if (action === 'all') {
      dispatch(reset())
      dispatch(resetYoga())
      dispatch(resetJourneys())
      dispatch(resetHabits())
      void clearSelfChecks()
    }
  }

  const download = async () => {
    setBusy(true)
    const r = await downloadMyData().catch(() => null)
    setBusy(false)
    setMsg(
      r
        ? `Downloaded ${r.keys} on-phone records${
            r.server ? ' and your server records' : ''
          }. Check your downloads folder.`
        : 'Could not prepare the download. Try again.'
    )
  }

  const deleteAccount = async () => {
    const supabase = getSupabase()
    if (!supabase || !DELETE_ACCOUNT_FN) {
      if (typeof window !== 'undefined') window.open(buildDeleteRequestMailto(), '_blank')
      return
    }
    setBusy(true)
    const res = await requestAccountDeletion(supabase)
    setBusy(false)
    if (!res.ok) return setMsg(res.message)
    await deleteLocalPracticeData(dispatch as never)
    await logoutToWelcome(dispatch as never)
  }
  const askDelete = () => {
    const m =
      'This permanently deletes your Praani account, practice history and saved choices. Payment records are kept where the law requires. This cannot be undone.'
    if (Platform.OS === 'web') {
      // eslint-disable-next-line no-alert
      if (typeof window !== 'undefined' && window.confirm(m)) void deleteAccount()
      return
    }
    Alert.alert('Delete your account?', m, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => void deleteAccount() },
    ])
  }

  const copy =
    pending === 'yoga'
      ? { title: P.clearYoga, message: P.clearYogaConfirm }
      : { title: P.clearAll, message: P.clearAllConfirm }

  return (
    <NextShell
      eyebrow="Privacy & data"
      title="Your account data."
      sub="Export your history, clear this device, or manage your account."
      back="You"
      note={false}
      testID="manage-data-screen"
    >
      <Rise i={1} style={ui.section}>
        <Panel tone="accent">
          <Text variant="heading" style={{ fontSize: 20 }}>
            Download my data
          </Text>
          <Text variant="caption" tone="secondary" style={{ marginTop: 6 }}>
            A JSON file of everything on this device
            {signedIn ? ' and on your account' : ''}, plus a CSV of your check-ins.
          </Text>
          <Button
            label={busy ? 'Preparing…' : 'Download my data'}
            style={{ marginTop: 16 }}
            onPress={() => void download()}
            testID="download-my-data"
          />
        </Panel>
      </Rise>
      {msg ? (
        <Text
          variant="caption"
          tone="accent"
          style={{ marginTop: 12 }}
          accessibilityLiveRegion="polite"
          testID="manage-data-msg"
        >
          {msg}
        </Text>
      ) : null}
      <Rise i={2} style={ui.section}>
        <Text variant="eyebrow" tone="secondary">
          On this device
        </Text>
        <Panel style={{ marginTop: 12, paddingVertical: 4, marginBottom: 84 }}>
          <Row
            icon="M12 3c4 4 6 7 6 10a6 6 0 0 1-12 0c0-3 2-6 6-10z"
            title={P.clearYoga}
            sub="Yoga history and saved routines"
            onPress={() => setPending('yoga')}
            testID="clear-yoga"
          />
          <View style={s.sep} />
          <Row
            icon="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"
            title={P.clearAll}
            sub="Every session, check-in and self-check on this device"
            onPress={() => setPending('all')}
            testID="clear-all"
          />
        </Panel>
      </Rise>
      <Rise i={3} style={ui.section}>
        <Text variant="eyebrow" tone="secondary">
          Privacy
        </Text>
        <Panel style={{ marginTop: 12, paddingVertical: 4, marginBottom: 84 }}>
          <Row
            icon="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
            title="Privacy notice & consents"
            sub="View what is synced and your notification preferences"
            onPress={() =>
              (
                navigation as never as {
                  navigate: (n: string) => void
                }
              ).navigate('Trust')
            }
            testID="open-trust"
          />
          <View style={s.sep} />
          <Row
            danger
            icon="M12 9v4M12 17h.01M10.3 3.9L2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"
            title={
              signedIn && DELETE_ACCOUNT_FN ? 'Delete account' : 'Request account deletion'
            }
            sub={
              signedIn
                ? 'Permanently closes your Praani account'
                : 'Send an account deletion request by email'
            }
            onPress={signedIn && DELETE_ACCOUNT_FN ? askDelete : () => void deleteAccount()}
            testID="delete-account"
          />
        </Panel>
      </Rise>
      <ConfirmDialog
        visible={pending != null}
        title={copy.title}
        message={copy.message}
        confirmLabel={copy.title}
        destructive
        onCancel={() => setPending(null)}
        onConfirm={run}
      />
    </NextShell>
  )
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, minHeight: 56 },
  sep: { height: 1, backgroundColor: C.hairline },
  icon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.accentSoft,
    borderWidth: 1,
    borderColor: 'rgba(143,209,168,0.28)',
  },
})
