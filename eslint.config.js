// Configuration ESLint (flat config).
// - typescript-eslint : règles TypeScript recommandées (tout le code)
// - react-hooks / react-refresh : règles des hooks et compatibilité HMR de Vite (application)
// - jsx-a11y : accessibilité, partie des bonnes pratiques UX/UI attendues (application)
// - playwright : bonnes pratiques des tests E2E (await oublié, test.only, attentes fragiles…)
// - storybook : stories conformes au format CSF (export par défaut, noms de stories…)
// - eslint-config-prettier : désactive les règles de mise en forme, laissées à Prettier
import js from '@eslint/js'
import prettier from 'eslint-config-prettier'
import jsxA11y from 'eslint-plugin-jsx-a11y'
import playwright from 'eslint-plugin-playwright'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import storybook from 'eslint-plugin-storybook'
import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default defineConfig([
  globalIgnores(['dist', 'coverage', 'storybook-static', 'playwright-report', 'test-results']),

  // Tout le code TypeScript
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, tseslint.configs.recommended],
    languageOptions: { ecmaVersion: 2022 },
    rules: {
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      eqeqeq: ['error', 'always'],
      'no-console': ['warn', { allow: ['warn', 'error'] }],
    },
  },

  // Application React (navigateur) et sa configuration Storybook
  {
    files: ['src/**/*.{ts,tsx}', '.storybook/**/*.{ts,tsx}'],
    extends: [
      reactHooks.configs.flat['recommended-latest'],
      reactRefresh.configs.vite,
      jsxA11y.flatConfigs.recommended,
    ],
    languageOptions: { globals: globals.browser },
  },

  // Fichiers exécutés par Node : configuration des outils et tests E2E
  {
    files: ['*.config.{js,ts}', 'e2e/**/*.ts'],
    languageOptions: { globals: globals.node },
  },

  // Tests E2E Playwright
  {
    files: ['e2e/**/*.ts'],
    extends: [playwright.configs['flat/recommended']],
    rules: {
      // Helpers qui contiennent eux-mêmes un expect
      'playwright/expect-expect': ['warn', { assertFunctionNames: ['expectScreen'] }],
    },
  },

  // Stories Storybook
  ...storybook.configs['flat/recommended'],
  {
    files: ['**/*.stories.{ts,tsx}'],
    rules: {
      // Une story exporte des objets de configuration, pas des composants
      'react-refresh/only-export-components': 'off',
    },
  },

  prettier,
])
