import * as React from 'react'
import { Alert, Platform } from 'react-native'
import { Divider, List } from 'react-native-paper'
import { useAppDispatch } from '../../hooks'
import { reset } from '../../redux/meditationSlice'
import { resetYoga } from '../../redux/yogaSlice'
import { openURL } from '../../utils'
import { StackNavigationProp } from '@react-navigation/stack'
import { ProfileParamList } from '../../types'
import { usePwaInstall } from '../../hooks/usePwaInstall'
import { AccountSection } from '../../components/billing/AccountSection'

interface Props {
  navigation: StackNavigationProp<ProfileParamList, 'ProfileScreen'>
}

const Settings = ({ navigation }: Props) => {
  const dispatch = useAppDispatch()
  const { isInstalled, canPromptInstall, promptInstall, isIosSafari } = usePwaInstall()

  const openPrivacyPolicy = () => {
    try {
      openURL('https://heylinda.netlify.app/privacy')
    } catch (error) {
      console.error(error)
    }
  }
  const clearAllData = () => {
    Alert.alert(
      'Clear All Data',
      'Delete meditation and yoga progress from this device? This cannot be undone.',
      [
        {
          text: 'Clear All',
          onPress: () => {
            dispatch(reset())
            dispatch(resetYoga())
          },
          style: 'destructive',
        },
        { text: 'Cancel' },
      ]
    )
  }

  const clearYogaOnly = () => {
    Alert.alert(
      'Clear Yoga Progress',
      'Reset streaks, badges, and yoga session history on this device?',
      [
        {
          text: 'Clear Yoga',
          onPress: () => dispatch(resetYoga()),
          style: 'destructive',
        },
        { text: 'Cancel' },
      ]
    )
  }

  const handleInstall = () => {
    if (canPromptInstall) {
      void promptInstall()
      return
    }
    if (Platform.OS === 'web' && isIosSafari && !isInstalled) {
      Alert.alert(
        'Add to Home Screen',
        'Tap Share at the bottom of Safari, then choose "Add to Home Screen".'
      )
    }
  }

  return (
    <>
      <AccountSection />
      {Platform.OS === 'web' && !isInstalled ? (
        <>
          <List.Item
            title="Install App"
            description="Add Hey Linda to your home screen"
            onPress={handleInstall}
          />
          <Divider />
        </>
      ) : null}
      <List.Item title="Clear Yoga Progress" onPress={clearYogaOnly} />
      <Divider />
      <List.Item title="Clear All Data" onPress={clearAllData} />
      <Divider />
      <List.Item title="Privacy Policy" onPress={openPrivacyPolicy} />
      <Divider />
      <List.Item title="About" onPress={() => navigation.navigate('AboutScreen')} />
      <Divider />
    </>
  )
}

export default Settings
