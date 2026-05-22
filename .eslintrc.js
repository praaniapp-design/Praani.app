module.exports = {
  plugins: ['react', 'react-native'],
  extends: ['@react-native-community'],
  env: {
    node: true,
    es6: true,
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
      files: ['jest.setup.js'],
      env: { jest: true },
    },
    {
      files: ['App.tsx', 'App.web.tsx'],
      globals: { globalThis: 'readonly' },
    },
    {
      files: ['public/**/*.js', 'services/web/**/*.ts', 'hooks/useServiceWorkerUpdate.ts'],
      env: { browser: true },
    },
    {
      files: ['services/medito/meditoApi.ts'],
      globals: { RequestInit: 'readonly' },
    },
    {
      files: ['screens/GuidedSessionScreen.tsx', 'screens/MeditoPlayerScreen.tsx'],
      rules: {
        'react-hooks/rules-of-hooks': 'off',
      },
    },
  ],
}
