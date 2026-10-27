/** Single mood entry: the old daily check-in route (and /checkin deep link) now opens "What's on your mind?".
 *  Past check-ins stay in redux moodSlice untouched, so stats/history keep working. */
import { useEffect } from 'react'
import type { StackNavigationProp } from '@react-navigation/stack'
import type { MainStackParamList } from '../../types'

export default function CheckInRedirect({
  navigation,
}: {
  navigation: StackNavigationProp<MainStackParamList, 'CheckIn'>
}) {
  useEffect(() => {
    navigation.replace('MindFlow', { entry: 'home' })
  }, [navigation])
  return null
}
