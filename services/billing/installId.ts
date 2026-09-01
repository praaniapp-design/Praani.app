import AsyncStorage from '@react-native-async-storage/async-storage'
import { v4 as uuidv4 } from 'uuid'

const KEY = '@praani/install_id'

export async function getOrCreateInstallId(): Promise<string> {
  const existing = await AsyncStorage.getItem(KEY)
  if (existing) {
    return existing
  }
  const id = uuidv4()
  await AsyncStorage.setItem(KEY, id)
  return id
}
