import { createNavigationContainerRef } from '@react-navigation/native'

/** App-wide nav ref — safe for overlays outside screen trees (e.g. PWA install). */
export const rootNavigationRef = createNavigationContainerRef()
