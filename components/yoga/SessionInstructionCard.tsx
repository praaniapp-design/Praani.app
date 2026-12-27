import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import YogaTheme from '../../constants/night/YogaTheme'
import YogaSessionTheme from '../../constants/YogaSessionTheme'

export interface SessionInstructionCardProps {
  text: string
  variant?: 'hub' | 'session'
}

export const SessionInstructionCard: React.FC<SessionInstructionCardProps> = ({
  text,
  variant = 'hub',
}) => {
  if (!text.trim()) {
    return null
  }
  const isSession = variant === 'session'

  return (
    <View style={[styles.card, isSession && styles.cardSession]}>
      <Text style={[styles.label, isSession && styles.labelSession]}>How to practice</Text>
      <Text style={[styles.body, isSession && styles.bodySession]}>{text}</Text>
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
  cardSession: {
    backgroundColor: YogaSessionTheme.surfaceInstruction,
    borderColor: YogaSessionTheme.surfaceInstructionBorder,
  },
  labelSession: {
    color: YogaSessionTheme.labelAccent,
  },
  bodySession: {
    color: YogaSessionTheme.text,
  },
})
