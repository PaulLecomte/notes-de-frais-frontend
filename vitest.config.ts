import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import { playwright } from '@vitest/browser-playwright'
import { defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from './vite.config'

/**
 * Tests de composants : chaque story Storybook est exécutée comme un test, dans un vrai Chromium.
 * Une story échoue si son rendu plante, si sa fonction `play` échoue ou si axe détecte
 * une violation d'accessibilité (parameters.a11y.test = 'error' dans .storybook/preview.tsx).
 * L'addon applique lui-même la configuration de .storybook/preview et des addons : pas de fichier de setup.
 */
export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      projects: [
        {
          extends: true,
          plugins: [storybookTest({ configDir: '.storybook' })],
          test: {
            name: 'storybook',
            browser: {
              enabled: true,
              headless: true,
              provider: playwright(),
              instances: [{ browser: 'chromium' }],
            },
          },
        },
      ],
    },
  }),
)
