import { createNavigationContainerRef } from '@react-navigation/native'

/** App-wide nav ref — safe for overlays outside screen trees (e.g. HeadphoneClaimBanner). */
export const rootNavigationRef = createNavigationContainerRef()
