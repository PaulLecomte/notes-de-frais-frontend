import { defineConfig, devices } from '@playwright/test'

// Ports dédiés : un serveur de développement lancé à côté (npm run dev, branché sur le vrai backend)
// n'est jamais réutilisé par erreur par les tests.
const MOCK_PORT = 5199
const HTTP_PORT = 5198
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
  projects: [
    {
      // Parcours métier et captures, sur l'API bouchonnée (le nom reste celui des captures de référence)
      name: 'chromium',
      testIgnore: 'http-client/**',
      use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${MOCK_PORT}` },
    },
    {
      // Client HTTP réel (jetons, renouvellement, expiration) face au faux backend de e2e/support/fakeBackend.ts
      name: 'http-client',
      testMatch: 'http-client/**/*.spec.ts',
      use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${HTTP_PORT}` },
    },
  ],
  webServer: [
    {
      // Mode « mock » : API en mémoire, données de démonstration connues et réinitialisées à chaque test
      command: `npm run dev:mock -- --port ${MOCK_PORT} --strictPort`,
      url: `http://localhost:${MOCK_PORT}`,
      reuseExistingServer: !isCI,
      timeout: 60_000,
    },
    {
      // Mode « http », build de production : ce qui sera livré, sans le double appel des effets
      // du StrictMode de développement (les tests vérifient la suite exacte des requêtes).
      // Les tests interceptent /api dans le navigateur ; le proxy pointe vers un port fermé :
      // une requête oubliée par le faux backend échoue au lieu d'atteindre un vrai backend.
      command: `npm run build && npm run preview -- --port ${HTTP_PORT} --strictPort`,
      url: `http://localhost:${HTTP_PORT}`,
      env: { API_PROXY_TARGET: 'http://127.0.0.1:9' },
      reuseExistingServer: !isCI,
      timeout: 180_000,
    },
  ],
})
