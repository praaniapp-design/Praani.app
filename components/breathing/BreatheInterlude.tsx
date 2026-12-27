import React, { useEffect, useRef, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { HomeStudioTheme } from '../../constants/night/HomeStudioTheme'
import { SessionCountIn } from '../session/SessionCountIn'

type Props = {
  onComplete: () => void
  /** Optional line under the countdown, e.g. the opening pose. */
  sub?: string
}

const INITIAL_DELAY_MS = 600
const STEP_MS = 1000

export const BreatheInterlude: React.FC<Props> = ({ onComplete, sub }) => {
  const [step, setStep] = useState(3)
  const mountedRef = useRef(true)
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete

  useEffect(() => {
    mountedRef.current = true

    const run = async () => {
      await new Promise((r) => setTimeout(r, INITIAL_DELAY_MS))
      if (!mountedRef.current) {
        return
      }

      for (const n of [3, 2, 1] as const) {
        if (!mountedRef.current) {
          return
        }
        setStep(n)
        await new Promise((r) => setTimeout(r, STEP_MS))
      }

      if (mountedRef.current) {
        onCompleteRef.current()
      }
    }

    void run()

    return () => {
      mountedRef.current = false
    }
  }, [])

  return (
    <View style={styles.overlay} pointerEvents="auto">
      <SessionCountIn count={step} eyebrow="Relax" sub={sub} />
    </View>
  )
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: HomeStudioTheme.canvas,
  },
})
