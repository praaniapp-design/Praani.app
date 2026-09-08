import { render } from '@testing-library/react-native'
import React from 'react'

import About from './index'
import { ProductCopy } from '../../../constants/ProductCopy'

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    goBack: jest.fn(),
    navigate: jest.fn(),
    getParent: () => ({ getParent: () => ({ navigate: jest.fn() }) }),
  }),
}))

describe('About', () => {
  test('renders studio copy and version', () => {
    const { getByText } = render(<About />)

    getByText(ProductCopy.about.version)
    getByText(ProductCopy.about.build)
    getByText(ProductCopy.about.whatTitle)
  })
})
