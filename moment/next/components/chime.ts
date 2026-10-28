/** Local chime for focus blocks and the wind-down timer. Bundled file, no network, no TTS. */
import { Audio } from 'expo-av'
import { Asset } from 'expo-asset'
import { Platform } from 'react-native'

// eslint-disable-next-line @typescript-eslint/no-var-requires
const BELL = require('../../../assets/audio/endingbell1.mp3')

export async function playChime(volume = 0.7): Promise<void> {
  try {
    const src =
      Platform.OS === 'web'
        ? { uri: Asset.fromModule(BELL).localUri || Asset.fromModule(BELL).uri }
        : BELL
    const { sound } = await Audio.Sound.createAsync(src, { shouldPlay: true, volume })
    sound.setOnPlaybackStatusUpdate((st) => {
      if ('didJustFinish' in st && st.didJustFinish) void sound.unloadAsync()
    })
  } catch {
    /* sound blocked or unavailable: the screen still shows the change */
  }
}
