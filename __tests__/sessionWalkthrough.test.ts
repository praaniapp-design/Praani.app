/**
 * Session walkthrough gate — simulates complete sessions through the production
 * SessionClock to guarantee every public class plays to completion with sane timing.
 */
import { SessionClock } from '../engine/sessionClock'
import { YOGA_COURSES, resolveCourseSchedule } from '../data/yoga-courses'

jest.useFakeTimers()

describe('every public class plays to completion', () => {
  for (const course of YOGA_COURSES) {
    it(`${course.name} (${course.id})`, () => {
      const sequence = resolveCourseSchedule(course)
      const clock = new SessionClock()
      clock.load(sequence, course.rest_between_poses)
      clock.play()
      let ticks = 0
      const MAX = 60 * 60
      while (clock.getSnapshot().phase !== 'complete' && ticks < MAX) {
        jest.advanceTimersByTime(1000)
        ticks++
      }
      const snap = clock.getSnapshot()
      clock.dispose()
      expect(snap.phase).toBe('complete')
      const target = course.duration_minutes * 60
      expect(Math.abs(ticks - target) / target).toBeLessThan(0.25)
    })
  }
})
