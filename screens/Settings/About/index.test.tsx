import { render } from '@testing-library/react-native'
import React from 'react'
import { SafeAreaProvider } from 'react-native-safe-area-context'

import About from './index'
import { ProductCopy } from '../../../constants/ProductCopy'

jest.mock('@react-navigation/native', () => ({
  createNavigationContainerRef: () => ({ isReady: () => false }),
  useNavigation: () => ({
    goBack: jest.fn(),
    navigate: jest.fn(),
    getParent: () => ({ getParent: () => ({ navigate: jest.fn() }) }),
  }),
}))

describe('About', () => {
  test('renders studio copy and version', () => {
    const { getByText } = render(
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 390, height: 844 },
          insets: { top: 0, left: 0, right: 0, bottom: 0 },
        }}
      >
        <About />
      </SafeAreaProvider>
    )

    getByText(ProductCopy.about.version)
    getByText(ProductCopy.about.whatBody)
  })
})
