import React from 'react'
import { Modal, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import AppTheme from '../../constants/AppTheme'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import {
  MEMBERSHIP_CORPORATE_RUPEES,
  MEMBERSHIP_FULL_RUPEES,
} from '../../constants/MembershipPricing'
import { openMembershipScreen } from '../../services/billing/membershipNav'
import { Icon } from '../ui/Icon'

type Props = {
  visible: boolean
  onClose: () => void
  onSubscribed?: () => void
}

const VALUE_PROPS = [
  'Full yoga, breathe, and listen library',
  'Complimentary Bluetooth headphones',
  'Guided courses after the first lesson',
]

export function PaywallSheet({ visible, onClose }: Props) {
  const onContinue = () => {
    onClose()
    openMembershipScreen()
  }

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <LinearGradient colors={['#121826', '#0A0E1A']} style={StyleSheet.absoluteFill} />
          <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
            <TouchableOpacity onPress={onClose} style={styles.close} accessibilityLabel="Close">
              <Icon name="close" size={22} color="#fff" />
            </TouchableOpacity>

            <Text style={styles.eyebrow}>MEMBERSHIP</Text>
            <Text style={styles.title}>Your private wellness studio</Text>
            <Text style={styles.sub}>
              One year of the studio. Banking and corporate employees pay half.
            </Text>

            <View style={styles.tiles}>
              {(['body-outline', 'water-outline', 'musical-notes-outline'] as const).map(
                (icon, i) => (
                  <View key={i} style={styles.tile}>
                    <Icon name={icon} size={22} color={AppTheme.dark.accentTeal} />
                    <Text style={styles.tileLabel}>
                      {i === 0 ? 'Yoga' : i === 1 ? 'Breathe' : 'Listen'}
                    </Text>
                  </View>
                )
              )}
            </View>

            {VALUE_PROPS.map((line) => (
              <View key={line} style={styles.bulletRow}>
                <Icon name="checkmark-circle" size={18} color={AppTheme.dark.accentTeal} />
                <Text style={styles.bullet}>{line}</Text>
              </View>
            ))}

            <View style={styles.planRow}>
              <View style={styles.planCard}>
                <Text style={styles.planPrice}>
                  ₹{MEMBERSHIP_FULL_RUPEES.toLocaleString('en-IN')}
                </Text>
                <Text style={styles.planPeriod}>/ year</Text>
              </View>
              <View style={[styles.planCard, styles.planCardActive]}>
                <View style={styles.bestBadge}>
                  <Text style={styles.bestBadgeText}>Corporate</Text>
                </View>
                <Text style={styles.planPrice}>
                  ₹{MEMBERSHIP_CORPORATE_RUPEES.toLocaleString('en-IN')}
                </Text>
                <Text style={styles.planPeriod}>/ year · 50% off</Text>
              </View>
            </View>

            <TouchableOpacity style={styles.cta} onPress={onContinue} activeOpacity={0.9}>
              <Text style={styles.ctaText}>Unlock membership</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={onClose} style={styles.dismiss}>
              <Text style={styles.dismissText}>Not now</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '92%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
  },
  scroll: {
    padding: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 28,
  },
  close: {
    alignSelf: 'flex-end',
    padding: 8,
    marginBottom: 8,
  },
  eyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 2,
    color: AppTheme.dark.accentTeal,
    marginBottom: 8,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 34,
    color: '#fff',
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: AppTheme.dark.textSecondary,
    lineHeight: 22,
    marginBottom: 20,
  },
  tiles: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  tile: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  tileLabel: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: '#fff',
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  bullet: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: '#fff',
    flex: 1,
  },
  planRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  planCard: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  planCardActive: {
    borderColor: AppTheme.dark.accentTeal,
    backgroundColor: 'rgba(45, 212, 191, 0.12)',
  },
  bestBadge: {
    alignSelf: 'flex-start',
    backgroundColor: AppTheme.hub.journeyGold,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginBottom: 6,
  },
  bestBadgeText: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    color: '#1C1917',
  },
  planPrice: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 22,
    color: '#fff',
  },
  planPeriod: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: AppTheme.dark.textMuted,
    marginTop: 2,
  },
  cta: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 18,
    borderRadius: 999,
    alignItems: 'center',
    marginTop: 4,
  },
  ctaText: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: '#0A0B14',
  },
  dismiss: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  dismissText: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: AppTheme.dark.textMuted,
  },
})
