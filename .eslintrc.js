module.exports = {
  plugins: ['react', 'react-native'],
  extends: ['@react-native-community'],
  env: {
    node: true,
    es6: true,
    jest: true,
  },
  rules: {
    '@typescript-eslint/no-explicit-any': 'warn',
    'react-native/no-unused-styles': 1,
    'react-native/no-color-literals': 1,
    semi: ['error', 'never'],
  },
  ignorePatterns: ['supabase/functions/**'],
  overrides: [
    {
      files: ['jest.setup.js', '__tests__/**/*'],
      env: { jest: true },
    },
    {
      files: [
        'App.tsx',
        'App.web.tsx',
        'public/**/*.js',
        'services/web/**/*.ts',
        'hooks/useServiceWorkerUpdate.ts',
        '**/*.web.ts',
        '**/*.web.tsx',
        'components/**/*.tsx',
        'screens/**/*.tsx',
        'utils/**/*.ts',
      ],
      env: { browser: true },
      globals: {
        globalThis: 'readonly',
        Notification: 'readonly',
        localStorage: 'readonly',
        HTMLElement: 'readonly',
        PointerEvent: 'readonly',
        CSSStyleDeclaration: 'readonly',
        Window: 'readonly',
        Navigator: 'readonly',
        Document: 'readonly',
        Screen: 'readonly',
        clients: 'readonly',
        atob: 'readonly',
        BufferSource: 'readonly',
        RequestInit: 'readonly',
      },
    },
    {
      files: ['services/medito/meditoApi.ts'],
      globals: { RequestInit: 'readonly' },
    },
    {
      files: ['services/billing/paymentReceipt.ts'],
      env: { browser: true },
      globals: { Blob: 'readonly' },
    },
    {
      files: [
        'hooks/useNotificationBootstrap.ts',
        'hooks/usePwaInstall.tsx',
        'services/notifications/**/*.ts',
      ],
      env: { browser: true },
      globals: {
        Notification: 'readonly',
        localStorage: 'readonly',
        atob: 'readonly',
        BufferSource: 'readonly',
        Window: 'readonly',
        Navigator: 'readonly',
      },
    },
    {
      files: [
        'screens/GuidedSessionScreen.tsx',
        'screens/MeditoPlayerScreen.tsx',
        'screens/KitJoinScreen.tsx',
      ],
      rules: {
        'react-hooks/rules-of-hooks': 'off',
      },
    },
    {
      files: ['screens/Home/concepts/**/*.tsx'],
      rules: {
        'react-hooks/rules-of-hooks': 'off',
        '@typescript-eslint/no-unused-vars': 'off',
      },
    },
  ],
}
