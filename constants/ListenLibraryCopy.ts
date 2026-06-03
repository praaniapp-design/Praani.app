/** User-facing copy for the guided audio / listen feature (no Medito branding). */
export const ListenLibraryCopy = {
  wordmark: 'Listen',
  hubTitle: 'Your private audio studio',
  hubSubtitle: 'Guided sessions for focus, recovery, and sleep — built for high-performance days.',
  hubGreetingSub: 'Find your practice.',
  essentialsSub: 'Curated essentials for banking professionals',

  quickPicks: 'Quick picks',
  yourPicks: 'Your picks',
  featured: 'Featured',
  popular: 'Popular',
  sessionLibrary: 'Session library',
  ambientLayer: 'Ambient layer',
  ambientCardTitle: 'Ambient sounds',
  ambientCardSub: 'Rain, forest, white noise & more',

  seeAll: 'See all',
  browseAllCollections: 'Browse all collections',
  exploreSub: 'Search and discover every collection',

  searchPlaceholder: 'Search sessions…',
  exploreTitle: 'Browse collections',

  collection: 'Collection',
  session: 'Session',
  voice: 'Voice',

  yourPicksTitle: 'Your picks',
  yourPicksEmpty: 'Save sessions you love — they will show up here.',
  savedOfflineTitle: 'Saved for offline',
  savedOfflineEmpty: 'Download sessions to listen without a connection.',
  ambientLayerTitle: 'Ambient layer',

  loadingLibrary: 'Loading your library…',
  browseWhenReady: 'Browse sessions when you are ready',
  noCollections: 'No collections right now. Pull to refresh.',
  noSessionsFound: 'No sessions match your search.',
  sessionsSection: 'Sessions',
  collectionsSection: 'Collections',
  searching: 'Searching…',
  noCollectionsMatch: 'No collections match your search',

  playerAmbient: 'Ambient',
  downloadSession: 'Download session',
  openSavedOffline: 'Open saved offline',
  playSession: 'Play session',
  pauseSession: 'Pause session',
  savedOfflineAlert: 'This session is now available offline in Saved for offline.',
  yourPicksHint:
    'Tap the heart on Featured, Session library, or collection screens to add your picks.',
  savedOfflineSub: 'Saved sessions play offline. Download more from the player while listening.',
  savedOfflineEmptyTitle: 'Nothing saved offline yet',
  savedOfflineEmptyBody:
    'Open any session, then tap the download icon on the player to save it here.',
  ambientLayerSub: 'Mix ambient sounds during guided audio sessions',
  duration: 'Duration',

  essentialsTitle: 'Hey Linda Essentials',
  essentialsSubDetail: 'Curated sessions — always available',
  extendedLibraryTitle: 'More sessions',
  extendedLibrarySub: 'Extended library (online)',
  extendedLibraryUnavailable: 'Additional meditation library is temporarily unavailable.',
  extendedLibraryRetry: 'Try again',

  sessionLibraryCount: (count: number) =>
    `${count} ${count === 1 ? 'collection' : 'collections'} in your library`,
} as const
