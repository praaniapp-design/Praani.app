/** User-facing copy for the guided audio / Meditate feature. */
export const ListenLibraryCopy = {
  wordmark: 'Meditate',
  hubTitle: 'Meditate',
  hubSubtitle: 'Guided audio for calm, focus, and sleep. Tap a session to play.',
  hubGreetingSub: 'Tap a session to begin.',

  /** Start here — essentials browser */
  browseTitle: 'Start here',
  browseHint: 'Short guided sessions · tap to play',

  /** Quick tools — emergency, timer, saved packs */
  toolsTitle: 'Quick tools',
  toolsHint: 'Emergency calm, timer, downloads, and favorites',

  savedTitle: 'Saved',
  featured: 'Featured',
  sessionLibrary: 'Session library',
  libraryDivider: 'Library',

  seeAll: 'See all',
  browseAllCollections: 'Browse all collections',
  exploreSub: 'Search every meditation collection',
  moreCollectionsSub: 'Library',

  soundsTabLink: 'Background sounds',
  soundsTabHint: 'Rain, waves, and focus noise · open Sounds tab',
  soundscapesTitle: 'Background sounds',
  soundscapesCardTitle: 'Background sounds',
  soundscapesCardSub: 'Rain, waves, and focus · use the Sounds tab',

  quickEntryHeading: 'Start here',
  quickEntrySub: 'One tap to play',

  downloadSession: 'Download session',
  searchPlaceholder: 'Search sessions…',
  exploreTitle: 'Browse collections',

  collection: 'Collection',
  session: 'Session',
  voice: 'Voice',

  yourPicksTitle: 'Saved',
  yourPicksEmpty: 'Save sessions you love — they will show up here.',
  savedOfflineTitle: 'Saved for offline',
  savedOfflineEmpty: 'Download sessions to listen without a connection.',

  loadingLibrary: 'Loading your library…',
  browseWhenReady: 'Browse sessions when you are ready',
  noCollections: 'No collections right now. Pull to refresh.',
  noSessionsFound: 'No sessions match your search.',
  sessionsSection: 'Sessions',
  collectionsSection: 'Collections',
  searching: 'Searching…',
  noCollectionsMatch: 'No collections match your search',

  playerAmbient: 'Background sound',
  ambientLayerTitle: 'Background sound',
  ambientLayerSub: 'Optional layer during a guided session',
  openSavedOffline: 'Open saved offline',
  playSession: 'Play session',
  pauseSession: 'Pause session',
  savedOfflineAlert: 'This session is now available offline in Saved for offline.',
  yourPicksHint: 'Tap the heart on sessions to add them here.',
  savedOfflineSub: 'Saved sessions play offline. Download more from the player while listening.',
  savedOfflineEmptyTitle: 'Nothing saved offline yet',
  savedOfflineEmptyBody:
    'Open any session, then tap the download icon on the player to save it here.',
  duration: 'Duration',

  essentialsTitle: 'Essentials',
  essentialsSubDetail: 'Curated sessions — always available',
  extendedLibraryTitle: 'Browse all collections',
  extendedLibrarySub: 'Library',
  extendedLibraryUnavailable: 'Additional meditation library is temporarily unavailable.',
  extendedLibraryRetry: 'Try again',

  sessionLibraryCount: (count: number) =>
    `${count} ${count === 1 ? 'collection' : 'collections'} in your library`,
} as const
