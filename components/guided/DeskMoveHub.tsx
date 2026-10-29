/**
 * @deprecated The primary Yoga surface is YogaDailyHub on YogaHome.
 * This wrapper remains so older imports cannot reopen a class grid.
 */
import React from 'react'
import { YogaDailyHub } from '../yoga/YogaDailyHub'

export function DeskMoveHub({
  onBack,
}: {
  onBack: () => void
  onOpenSession?: (courseId: string) => void
  onOpenVoice?: (sessionId: string, autostart: boolean) => void
}) {
  return <YogaDailyHub onBack={onBack} />
}
