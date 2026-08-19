import React from 'react'
import { Modal, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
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
          <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
            <TouchableOpacity onPress={onClose} style={styles.close} accessibilityLabel="Close">
              <Icon name="close" size={22} color={PraaniTheme.ink} />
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
                    <Icon name={icon} size={22} color={PraaniTheme.primary} />
                    <Text style={styles.tileLabel}>
                      {i === 0 ? 'Yoga' : i === 1 ? 'Breathe' : 'Listen'}
                    </Text>
                  </View>
                )
              )}
            </View>

            {VALUE_PROPS.map((line) => (
              <View key={line} style={styles.bulletRow}>
                <Icon name="checkmark-circle" size={18} color={PraaniTheme.primary} />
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
    backgroundColor: 'rgba(26, 43, 37, 0.35)',
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '92%',
    backgroundColor: PraaniTheme.card,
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
    color: PraaniTheme.primary,
    marginBottom: 8,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 34,
    color: PraaniTheme.ink,
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: PraaniTheme.sub,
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
    backgroundColor: PraaniTheme.card,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
  },
  tileLabel: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: PraaniTheme.ink,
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
    color: PraaniTheme.ink,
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
    borderColor: PraaniTheme.border,
    backgroundColor: PraaniTheme.card,
  },
  planCardActive: {
    borderColor: PraaniTheme.primary,
    backgroundColor: PraaniTheme.primaryLight,
  },
  bestBadge: {
    alignSelf: 'flex-start',
    backgroundColor: PraaniTheme.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginBottom: 6,
  },
  bestBadgeText: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    color: PraaniTheme.primary,
  },
  planPrice: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 22,
    color: PraaniTheme.ink,
  },
  planPeriod: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: PraaniTheme.sub,
    marginTop: 2,
  },
  cta: {
    backgroundColor: PraaniTheme.primary,
    paddingVertical: 18,
    borderRadius: 999,
    alignItems: 'center',
    marginTop: 4,
  },
  ctaText: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: '#FFFFFF',
  },
  dismiss: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  dismissText: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: PraaniTheme.sub,
  },
})
