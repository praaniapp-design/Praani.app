import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { DisplayFonts, HomeFonts } from '../../../constants/HomeTypography'
import { Icon } from '../../ui/Icon'

type Props = {
  minutesToday: number
  goalMinutes: number
  currentStreak: number
  daysThisWeek: number
  onTilePress?: (metric: string) => void
}

export function MNCBiometricMetricsGrid({
  minutesToday,
  goalMinutes,
  currentStreak,
  daysThisWeek,
  onTilePress,
}: Props): React.ReactElement {
  return (
    <View style={styles.container}>
      <View style={styles.gridHeader}>
        <Text style={styles.gridEyebrow}>BIOMETRIC MATRIX</Text>
        <Text style={styles.gridTitle}>Performance & Balance</Text>
      </View>

      <View style={styles.grid}>
        {/* Tile 1: Vital Recovery */}
        <TouchableOpacity
          style={styles.tile}
          onPress={() => onTilePress?.('recovery')}
          activeOpacity={0.88}
        >
          <LinearGradient
            colors={['rgba(6, 182, 212, 0.12)', 'rgba(12, 16, 26, 0.9)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.tileGradient}
          >
            <View style={styles.tileTop}>
              <Icon name="sparkle" size={14} color="#06B6D4" />
              <Text style={styles.tileBadge}>94%</Text>
            </View>
            <Text style={styles.tileVal}>Optimal</Text>
            <Text style={styles.tileLabel}>Nervous Balance</Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Tile 2: Practice Today */}
        <TouchableOpacity
          style={styles.tile}
          onPress={() => onTilePress?.('practice')}
          activeOpacity={0.88}
        >
          <LinearGradient
            colors={['rgba(139, 92, 246, 0.12)', 'rgba(12, 16, 26, 0.9)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.tileGradient}
          >
            <View style={styles.tileTop}>
              <Icon name="timer-outline" size={14} color="#8B5CF6" />
              <Text style={styles.tileBadge}>{goalMinutes}m Target</Text>
            </View>
            <Text style={styles.tileVal}>{minutesToday} Mins</Text>
            <Text style={styles.tileLabel}>Mindful Practice</Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Tile 3: Weekly Consistency */}
        <TouchableOpacity
          style={styles.tile}
          onPress={() => onTilePress?.('consistency')}
          activeOpacity={0.88}
        >
          <LinearGradient
            colors={['rgba(16, 185, 129, 0.12)', 'rgba(12, 16, 26, 0.9)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.tileGradient}
          >
            <View style={styles.tileTop}>
              <Icon name="calendar-outline" size={14} color="#10B981" />
              <Text style={styles.tileBadge}>This Week</Text>
            </View>
            <Text style={styles.tileVal}>{daysThisWeek}/7 Days</Text>
            <Text style={styles.tileLabel}>Weekly Frequency</Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Tile 4: Active Streak */}
        <TouchableOpacity
          style={styles.tile}
          onPress={() => onTilePress?.('streak')}
          activeOpacity={0.88}
        >
          <LinearGradient
            colors={['rgba(245, 158, 11, 0.12)', 'rgba(12, 16, 26, 0.9)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.tileGradient}
          >
            <View style={styles.tileTop}>
              <Icon name="flame" size={14} color="#F59E0B" />
              <Text style={styles.tileBadge}>Active</Text>
            </View>
            <Text style={styles.tileVal}>{currentStreak} Days</Text>
            <Text style={styles.tileLabel}>Current Velocity</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 28,
  },
  gridHeader: {
    marginBottom: 12,
  },
  gridEyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.5,
    color: '#06B6D4',
  },
  gridTitle: {
    fontFamily: DisplayFonts.bold,
    fontSize: 22,
    color: '#FFFFFF',
    marginTop: 2,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  tile: {
    width: '48%',
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  tileGradient: {
    padding: 16,
    minHeight: 110,
    justifyContent: 'space-between',
  },
  tileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tileBadge: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.6)',
  },
  tileVal: {
    fontFamily: DisplayFonts.bold,
    fontSize: 22,
    color: '#FFFFFF',
    marginTop: 10,
  },
  tileLabel: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    color: '#8A8FA3',
    marginTop: 2,
  },
})
