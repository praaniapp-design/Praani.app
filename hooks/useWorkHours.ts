import { useCallback, useEffect, useState } from 'react'
import { DEFAULT_WORK_HOURS, type WorkHours } from '../data/yoga/voice/moveForNow'
import { loadWorkHours, saveWorkHours } from '../services/voice/workHours'

export function useWorkHours() {
  const [wh, setWh] = useState<WorkHours>(DEFAULT_WORK_HOURS)
  useEffect(() => {
    let live = true
    void loadWorkHours().then((w) => live && setWh(w))
    return () => {
      live = false
    }
  }, [])
  const update = useCallback((w: WorkHours) => {
    setWh(w)
    void saveWorkHours(w)
  }, [])
  return { wh, update }
}
