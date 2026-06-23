import React from 'react'
import { Alert, Platform, StyleSheet, Text, TouchableOpacity } from 'react-native'
import { HomeFonts } from '../../constants/HomeTypography'
import AppTheme from '../../constants/AppTheme'
import { scheduleWindDownReminder } from '../../services/notifications/pwaNotifications'

type Props = {
  visible: boolean
}

export function HomeWindDownChip({ visible }: Props): React.ReactElement | null {
  if (!visible) {
    return null
  }

  const onPress = () => {
    void (async () => {
      const ok = await scheduleWindDownReminder(21)
      if (Platform.OS === 'web') {
        Alert.alert(
          ok ? 'Reminder set' : 'Enable notifications',
          ok
            ? 'We will nudge you at 9pm to wind down.'
            : 'Allow notifications in your browser to get evening reminders.'
        )
      }
    })()
  }

  return (
    <TouchableOpacity style={styles.chip} onPress={onPress} activeOpacity={0.88}>
      <Text style={styles.text}>Tonight: wind down at 9pm →</Text>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  chip: {
    alignSelf: 'flex-start',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: AppTheme.hub.border,
    backgroundColor: 'transparent',
    marginTop: 4,
  },
  text: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: AppTheme.hub.textSecondary,
  },
})
