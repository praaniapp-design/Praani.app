import { useNavigation } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'
import { useCallback } from 'react'
import type { HomeModalityId } from '../components/home/concepts/homeConceptData'
import { HOME_MODALITIES } from '../components/home/concepts/homeConceptData'
import type { MainStackParamList } from '../types'
import { navigatePrescription } from '../utils/homePrescription'
import { resolveMainStackNavigation } from '../utils/navigateToMain'
import type { WellnessRecommendation } from '../utils/wellnessRecommender'

export function useHomeConceptNav() {
  const navigation = useNavigation()
  const mainNav = resolveMainStackNavigation(
    navigation as unknown as StackNavigationProp<MainStackParamList>
  )

  const navigateMain = useCallback(
    <T extends keyof MainStackParamList>(name: T, params?: MainStackParamList[T]) => {
      const nav = mainNav ?? (navigation as unknown as StackNavigationProp<MainStackParamList>)
      const go = nav.navigate as unknown as (n: string, p?: object) => void
      go(name as string, params as object | undefined)
    },
    [mainNav, navigation]
  )

  const openModality = useCallback(
    (id: HomeModalityId) => {
      const mod = HOME_MODALITIES.find((m) => m.id === id)
      if (!mod) {
        return
      }
      if (mod.routeParams) {
        navigateMain(mod.route, mod.routeParams)
        return
      }
      navigateMain(mod.route)
    },
    [navigateMain]
  )

  const startPrescription = useCallback(
    (rec: WellnessRecommendation) => {
      const nav = mainNav ?? (navigation as StackNavigationProp<MainStackParamList>)
      navigatePrescription(nav, rec)
    },
    [mainNav, navigation]
  )

  const openDailyResetPicker = useCallback(() => {
    navigateMain('DailyResetPicker')
  }, [navigateMain])

  const openCheckIn = useCallback(() => {
    navigateMain('CheckIn')
  }, [navigateMain])

  return {
    navigateMain,
    openModality,
    startPrescription,
    openDailyResetPicker,
    openCheckIn,
    goBack: navigation.goBack,
  }
}
