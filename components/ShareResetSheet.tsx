/** Clean share sheet for one free reset. Shown from the end of a reset. */
import React from 'react'
import { View } from 'react-native'
import { Button, Sheet, Text } from './ds'
import { RESET_BY_ID } from '../moment/content/resets'
import { buildResetLink, shareReset, type ShareResult } from '../services/share/resetLink'

export function ShareResetSheet({
  trackId,
  visible,
  onClose,
}: {
  trackId: string
  visible: boolean
  onClose: () => void
}): React.ReactElement {
  const [result, setResult] = React.useState<ShareResult | null>(null)
  const title = RESET_BY_ID[trackId]?.title ?? 'This reset'
  React.useEffect(() => {
    if (!visible) {
      setResult(null)
    }
  }, [visible])
  return (
    <Sheet visible={visible} onClose={onClose}>
      <View testID="share-sheet">
        <Text variant="eyebrow" tone="secondary">
          Share a reset
        </Text>
        <Text variant="heading" style={{ marginTop: 8 }}>
          {title}
        </Text>
        <Text variant="body" tone="secondary" style={{ marginTop: 8 }}>
          Your colleague opens this one reset straight away. No sign-up, and they see nothing about
          you.
        </Text>
        <Text variant="caption" tone="secondary" style={{ marginTop: 12 }} testID="share-link">
          {buildResetLink(trackId)}
        </Text>
        <Button
          label="Share link"
          onPress={async () => setResult(await shareReset(trackId))}
          style={{ marginTop: 20 }}
          testID="share-go"
        />
        {result === 'copied' ? (
          <Text variant="caption" tone="accent" style={{ marginTop: 12 }}>
            Link copied.
          </Text>
        ) : null}
        {result === 'unavailable' ? (
          <Text variant="caption" tone="secondary" style={{ marginTop: 12 }}>
            Sharing is not available here. Copy the link above.
          </Text>
        ) : null}
        <Button label="Close" kind="quiet" onPress={onClose} style={{ marginTop: 8 }} />
      </View>
    </Sheet>
  )
}
