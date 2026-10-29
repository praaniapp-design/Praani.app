import React from 'react'
import { fireEvent, render } from '@testing-library/react-native'
import { configureStore } from '@reduxjs/toolkit'
import { Provider } from 'react-redux'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import rootReducer from '../redux/rootReducer'
import { YogaDailyHub } from '../components/yoga/YogaDailyHub'
import { HOME_MODALITIES } from '../components/home/concepts/homeConceptData'
import fs from 'fs'
import path from 'path'

const mockNavigate = jest.fn()

jest.mock('@react-navigation/native', () => {
  const actual = jest.requireActual('@react-navigation/native')
  return {
    ...actual,
    useNavigation: () => ({
      navigate: mockNavigate,
      goBack: jest.fn(),
      canGoBack: () => false,
      dispatch: jest.fn(),
      getParent: () => undefined,
      getState: () => ({ routeNames: ['YogaHome'] }),
    }),
  }
})

const store = configureStore({ reducer: rootReducer })
const atDesk = new Date(2026, 9, 15, 10, 15)

function renderHub() {
  return render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <Provider store={store}>
        <YogaDailyHub now={atDesk} />
      </Provider>
    </SafeAreaProvider>
  )
}

describe('yoga daily hub', () => {
  beforeEach(() => {
    mockNavigate.mockClear()
  })

  it('opens on today’s desk practice, not the pose library', () => {
    const { getByText, getByTestId, queryByText, queryByTestId } = renderHub()
    expect(getByText('Seated Spine')).toBeTruthy()
    expect(getByText('What needs attention?')).toBeTruthy()
    expect(getByTestId('yoga-daily-status').props.children).toBe('Not yet today')
    expect(queryByText('Pose library')).toBeNull()
    expect(queryByTestId('yoga-pose-library')).toBeNull()
    expect(mockNavigate).not.toHaveBeenCalled()
  })

  it('starts the hero and an attention chip without opening the pose library', () => {
    const { getByTestId } = renderHub()
    fireEvent.press(getByTestId('yoga-daily-start'))
    expect(mockNavigate).toHaveBeenCalledWith('YogaVoiceSession', {
      sessionId: 'desk-spine',
      autostart: true,
    })
    fireEvent.press(getByTestId('yoga-attention-neck'))
    expect(mockNavigate).toHaveBeenCalledWith('YogaVoiceSession', {
      sessionId: 'desk-neck',
      autostart: true,
    })
    expect(mockNavigate).not.toHaveBeenCalledWith('PoseLibrary', expect.anything())
  })

  it('keeps the pose library behind More', () => {
    const { getByTestId, queryByTestId } = renderHub()
    expect(queryByTestId('yoga-pose-library')).toBeNull()
    fireEvent.press(getByTestId('yoga-more'))
    expect(getByTestId('yoga-pose-library')).toBeTruthy()
    fireEvent.press(getByTestId('yoga-pose-library'))
    expect(mockNavigate).toHaveBeenCalledWith('PoseLibrary', {})
  })

  it('uses Morning Wake-Up before work, and still hides the pose library', () => {
    const morning = new Date(2026, 9, 15, 7, 0)
    const { getByText, queryByTestId } = render(
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 390, height: 844 },
          insets: { top: 0, left: 0, right: 0, bottom: 0 },
        }}
      >
        <Provider store={store}>
          <YogaDailyHub now={morning} />
        </Provider>
      </SafeAreaProvider>
    )
    expect(getByText('Morning Wake-Up')).toBeTruthy()
    expect(getByText('THIS MORNING')).toBeTruthy()
    expect(queryByTestId('yoga-pose-library')).toBeNull()
  })

  it('does not use the pose library as the Yoga route', () => {
    expect(HOME_MODALITIES.find((m) => m.id === 'yoga_sessions')?.route).toBe('YogaHome')
    const nav = fs.readFileSync(path.join(__dirname, '../navigation/MainNavigator.tsx'), 'utf8')
    expect(nav).toMatch(/name="YogaHome"[\s\S]{0,120}YogaHomeScreen/)
    expect(nav).not.toMatch(/name="YogaHome"[\s\S]{0,120}RedirectToDeskYoga/)
    const home = fs.readFileSync(path.join(__dirname, '../screens/YogaHomeScreen.tsx'), 'utf8')
    expect(home).not.toMatch(/PoseLibrary/)
    const player = fs.readFileSync(
      path.join(__dirname, '../screens/YogaVoiceSessionScreen.tsx'),
      'utf8'
    )
    expect(player).toMatch(/useFocusEffect/)
    expect(player).toMatch(/VOICE_SAFETY_LINE/)
    expect(player).toMatch(/pauseRef\.current\(\)/)
  })
})
