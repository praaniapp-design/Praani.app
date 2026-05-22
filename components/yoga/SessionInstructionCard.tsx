import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import YogaTheme from '../../constants/YogaTheme'

export interface SessionInstructionCardProps {
  text: string
}

export const SessionInstructionCard: React.FC<SessionInstructionCardProps> = ({ text }) => {
  if (!text.trim()) return null

  return (
    <View style={styles.card}>
      <Text style={styles.label}>How to practice</Text>
      <Text style={styles.body}>{text}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: YogaTheme.spacing.lg,
    marginTop: YogaTheme.spacing.sm,
    padding: YogaTheme.spacing.md,
    borderRadius: YogaTheme.radius.md,
    backgroundColor: YogaTheme.surface,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
  },
  label: {
    fontSize: 11,
    color: YogaTheme.accent,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: YogaTheme.spacing.sm,
  },
  body: {
    fontSize: 15,
    color: YogaTheme.text,
    lineHeight: 22,
  },
})
