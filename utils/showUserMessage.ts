import { Alert, Platform } from 'react-native'

/** Show a message on web and native (Alert.alert is unreliable on web). */
export function showUserMessage(title: string, message?: string): void {
  const body = message ? `${title}\n\n${message}` : title
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    window.alert(body)
    return
  }
  if (message) {
    Alert.alert(title, message)
    return
  }
  Alert.alert(title)
}
