import { useCallback, useEffect, useState } from 'react'
import {
  loadStoredMix,
  MIX_DEFAULTS,
  resolveMix,
  saveMix,
  type MixScope,
  type VoiceMix,
} from '../services/voice/voiceMix'

/** Voice / Chime / Music toggles for a scope, persisted. Starts from the first-run defaults (voice ON). */
export function useVoiceMix(scope: MixScope, musicDefault?: boolean) {
  const [mix, setMix] = useState<VoiceMix>(() => resolveMix(scope, null, musicDefault))
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    let live = true
    void loadStoredMix().then((s) => {
      if (live) {
        setMix(resolveMix(scope, s, musicDefault))
        setLoaded(true)
      }
    })
    return () => {
      live = false
    }
  }, [scope, musicDefault])
  const set = useCallback(
    (patch: Partial<VoiceMix>) => {
      setMix((m) => ({ ...m, ...patch }))
      void saveMix(scope, patch)
    },
    [scope]
  )
  return { mix, set, loaded, defaults: MIX_DEFAULTS[scope] }
}
