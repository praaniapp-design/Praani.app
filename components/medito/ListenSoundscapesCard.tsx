import React from 'react'
import { ImageBackground, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { HomeFonts } from '../../constants/HomeTypography'
import { ListenLibraryCopy } from '../../constants/ListenLibraryCopy'
import { ListenSessionTheme } from '../../constants/ListenSessionTheme'
import YogaTheme from '../../constants/YogaTheme'
import { Icon } from '../ui/Icon'

type Props = {
  onPress: () => void
}

const BG = require('../../assets/images/tea.jpg')

/** Full-bleed entry to ambient / background sounds. */
export const ListenSoundscapesCard: React.FC<Props> = ({ onPress }) => (
  <View style={styles.wrap}>
    <Text style={styles.sectionTitle}>{ListenLibraryCopy.soundscapesTitle}</Text>
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.92}>
      <ImageBackground source={BG} style={styles.image} imageStyle={styles.imageInner}>
        <LinearGradient
          colors={['rgba(10,11,20,0.15)', 'rgba(10,11,20,0.78)']}
          style={styles.gradient}
        >
          <View style={styles.body}>
            <Text style={styles.title}>{ListenLibraryCopy.soundscapesCardTitle}</Text>
            <Text style={styles.sub}>{ListenLibraryCopy.soundscapesCardSub}</Text>
          </View>
          <View style={styles.chevron}>
            <Icon name="chevron-forward" size={20} color="#fff" />
          </View>
        </LinearGradient>
      </ImageBackground>
    </TouchableOpacity>
  </View>
)

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 20,
    paddingHorizontal: YogaTheme.spacing.lg,
  },
  sectionTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: YogaTheme.textMuted,
    letterSpacing: 0.6,
    marginBottom: 12,
  },
  card: {
    height: 120,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
  },
  image: { flex: 1 },
  imageInner: { borderRadius: 20 },
  gradient: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 16,
  },
  body: { flex: 1 },
  title: {
    fontFamily: HomeFonts.bold,
    fontSize: 18,
    color: '#fff',
    marginBottom: 4,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: 'rgba(255,255,255,0.88)',
  },
  chevron: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: ListenSessionTheme.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
})
