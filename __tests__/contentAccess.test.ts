import { voiceAccessId } from '../data/yoga/voice/voiceSessions'
import { YOGA_COURSES } from '../data/yoga-courses'
import { getBreathePaywallFreeIds } from '../data/breathingTechniques'
import { billingInitialState } from '../redux/billingSlice'
import type { RootState } from '../redux/store'
import {
  canAccessBreathingTechnique,
  canAccessCustomYogaSession,
  canAccessEssentialsTrack,
  canAccessGuidedVideo,
  canAccessYogaCourse,
  selectIsPro,
} from '../services/billing/contentAccess'
import { getBundledEssentialsCatalog } from '../services/listen/listenEssentialsLoader'
import { isPlaylistPreviewVideo } from '../data/guidedVideos'
import { GUIDED_VIDEOS } from '../data/guidedVideos'

jest.mock('../services/billing/billingConfig', () => ({
  isPaywallEnabled: jest.fn(() => true),
  getBillingExtra: jest.fn(() => ({})),
  parseIdList: jest.requireActual('../services/billing/billingConfig').parseIdList,
}))

function billingState(overrides: Partial<typeof billingInitialState> = {}): RootState {
  return {
    billing: { ...billingInitialState, ...overrides },
  } as RootState
}

describe('contentAccess entitlement truth table', () => {
  const freeYogaId = YOGA_COURSES[0]!.id
  const lockedYogaId = YOGA_COURSES.find((c) => c.id !== freeYogaId)!.id
  const freeBreatheIds = getBreathePaywallFreeIds()
  const freeBreatheId = freeBreatheIds[0]!
  const lockedBreatheId = 'deep-calm'

  beforeAll(() => {
    expect(freeYogaId).toBeTruthy()
    expect(lockedYogaId).toBeTruthy()
    expect(freeBreatheIds.length).toBeGreaterThan(0)
    expect(freeBreatheIds).not.toContain(lockedBreatheId)
  })

  describe('guest (isPro false)', () => {
    const guest = billingState({ isPro: false, planExpiresAt: null })

    it('allows free yoga and breathe ids', () => {
      expect(selectIsPro(guest)).toBe(false)
      expect(canAccessYogaCourse(guest, freeYogaId)).toBe(true)
      expect(canAccessBreathingTechnique(guest, freeBreatheId)).toBe(true)
    })

    it('guided yoga sessions: Neck Release, Between Meetings, Morning Wake-Up are free; the rest are members only', () => {
      for (const id of ['desk-neck', 'desk-between', 'morning-wakeup']) {
        expect(canAccessYogaCourse(guest, voiceAccessId(id))).toBe(true)
      }
      for (const id of ['desk-hips', 'morning-flow', 'evening-winddown', 'night-restorative']) {
        expect([id, canAccessYogaCourse(guest, voiceAccessId(id))]).toEqual([id, false])
      }
    })

    it('denies locked yoga/breathe and custom yoga', () => {
      expect(canAccessYogaCourse(guest, lockedYogaId)).toBe(false)
      expect(canAccessBreathingTechnique(guest, lockedBreatheId)).toBe(false)
      expect(canAccessCustomYogaSession(guest)).toBe(false)
    })

    it('guided resets (the listen catalog) are open to guests', () => {
      const catalog = getBundledEssentialsCatalog()
      expect(catalog.sessions.length).toBeGreaterThanOrEqual(23)
      for (const s of catalog.sessions) {
        expect(s.audioUrl).not.toMatch(/^https?:/i)
        expect(canAccessEssentialsTrack(guest, s.id)).toBe(true)
      }
    })

    it('allows playlist preview videos and denies other library videos', () => {
      const preview = GUIDED_VIDEOS.find((v) => isPlaylistPreviewVideo(v.id))
      const locked = GUIDED_VIDEOS.find((v) => !isPlaylistPreviewVideo(v.id))
      expect(preview).toBeTruthy()
      expect(locked).toBeTruthy()
      expect(canAccessGuidedVideo(guest, preview!.id)).toBe(true)
      expect(canAccessGuidedVideo(guest, locked!.id)).toBe(false)
    })
  })

  describe('pro with future planExpiresAt', () => {
    const pro = billingState({
      isPro: true,
      planExpiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000,
    })

    it('allows all yoga, breathe, and custom yoga', () => {
      expect(selectIsPro(pro)).toBe(true)
      expect(canAccessYogaCourse(pro, freeYogaId)).toBe(true)
      expect(canAccessYogaCourse(pro, lockedYogaId)).toBe(true)
      expect(canAccessBreathingTechnique(pro, freeBreatheId)).toBe(true)
      expect(canAccessBreathingTechnique(pro, lockedBreatheId)).toBe(true)
      expect(canAccessCustomYogaSession(pro)).toBe(true)
    })
  })

  describe('expired (isPro true, planExpiresAt in past)', () => {
    const expired = billingState({
      isPro: true,
      planExpiresAt: Date.now() - 60_000,
    })

    it('behaves like guest for access checks', () => {
      expect(selectIsPro(expired)).toBe(false)
      expect(canAccessYogaCourse(expired, freeYogaId)).toBe(true)
      expect(canAccessYogaCourse(expired, lockedYogaId)).toBe(false)
      expect(canAccessBreathingTechnique(expired, freeBreatheId)).toBe(true)
      expect(canAccessBreathingTechnique(expired, lockedBreatheId)).toBe(false)
      expect(canAccessCustomYogaSession(expired)).toBe(false)
    })
  })

  describe('planExpiresAt null + isPro true', () => {
    const openEnded = billingState({ isPro: true, planExpiresAt: null })

    it('is not treated as pro — a missing end date is not active forever', () => {
      expect(selectIsPro(openEnded)).toBe(false)
      expect(canAccessYogaCourse(openEnded, lockedYogaId)).toBe(false)
      expect(canAccessBreathingTechnique(openEnded, lockedBreatheId)).toBe(false)
      expect(canAccessCustomYogaSession(openEnded)).toBe(false)
    })
  })
})
