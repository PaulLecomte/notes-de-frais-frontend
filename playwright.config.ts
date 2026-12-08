import { defineConfig, devices } from '@playwright/test'

// Port dédié : un serveur de développement lancé à côté (npm run dev, branché sur le vrai backend)
// n'est jamais réutilisé par erreur par les tests.
const PORT = 5199
const isCI = Boolean(process.env.CI)

/**
 * Tests E2E : filet de sécurité du refactoring.
 * Ils pilotent l'application comme un utilisateur (rôles, libellés accessibles) et ne dépendent pas
 * de la structure HTML : ils doivent rester verts pendant toute la migration vers le design system.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  reporter: isCI ? [['github'], ['html', { open: 'never' }]] : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    // Formats de date et de montant déterministes, quel que soit le poste
    locale: 'fr-FR',
    timezoneId: 'Europe/Paris',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  expect: {
    // VISUAL_STRICT=1 : aucun pixel de différence toléré. À utiliser pendant un refactoring
    // censé ne rien changer à l'écran ; la tolérance par défaut absorbe le bruit de rendu.
    toHaveScreenshot: { maxDiffPixelRatio: process.env.VISUAL_STRICT ? 0 : 0.01, animations: 'disabled' },
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    // Mode « mock » : API en mémoire, données de démonstration connues et réinitialisées à chaque test
    command: `npm run dev:mock -- --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !isCI,
    timeout: 60_000,
  },
})
