import * as Application from 'expo-application'
import Constants from 'expo-constants'
import * as React from 'react'
import { StyleSheet } from 'react-native'
import { Caption, Divider, List } from 'react-native-paper'

import { AppConfig } from '../../../constants/AppConfig'
import { openURL } from '../../../utils'

const appVersion = Application.nativeApplicationVersion ?? Constants.expoConfig?.version ?? '—'

const buildVersion = Application.nativeBuildVersion ?? Constants.expoConfig?.ios?.buildNumber ?? '—'

const About = () => {
  const openAboutUs = () => {
    try {
      openURL(AppConfig.aboutUrl)
    } catch (error) {
      if (__DEV__) {
        console.error(error)
      }
    }
  }

  return (
    <>
      <List.Item
        title="Application Version"
        right={() => <Caption style={styles.caption}>{appVersion}</Caption>}
      />
      <Divider />
      <List.Item
        title="Build Version"
        right={() => <Caption style={styles.caption}>{buildVersion}</Caption>}
      />
      <Divider />
      <List.Item title="About Us" onPress={openAboutUs} />
      <Divider />
    </>
  )
}

const styles = StyleSheet.create({
  caption: {
    marginTop: 5,
  },
})

export default About
