import { resolveMainStackNavigation } from '../navigateToMain'

describe('resolveMainStackNavigation', () => {
  it('walks past Home stack and tabs to the Main stack that can open sessions', () => {
    const main = {
      getState: () => ({ routeNames: ['Main', 'BreathingSession', 'GuidedSession'] }),
      replace: jest.fn(),
    }
    const tabs = {
      getState: () => ({ routeNames: ['Home', 'Sound', 'Progress', 'Profile'] }),
      getParent: () => main,
      replace: jest.fn(),
    }
    const homeStack = {
      getState: () => ({ routeNames: ['HomeScreen'] }),
      getParent: () => tabs,
      replace: jest.fn(),
    }

    expect(resolveMainStackNavigation(homeStack)).toBe(main)
  })

  it('returns the given navigator when it already hosts session screens', () => {
    const main = {
      getState: () => ({ routeNames: ['BreathingSession'] }),
      replace: jest.fn(),
    }
    expect(resolveMainStackNavigation(main)).toBe(main)
  })

  it('returns the original navigator when parents cannot be inspected', () => {
    const nav = { replace: jest.fn() }
    expect(resolveMainStackNavigation(nav)).toBe(nav)
  })
})
