/** Suggest a single course based on time of day. */
export function getQuickPickCourseId(hour = new Date().getHours()): string {
  if (hour >= 5 && hour < 12) {
    return 'morning-flow'
  }
  if (hour >= 12 && hour < 17) {
    return 'calm-breath-10'
  }
  return 'evening-unwind'
}
