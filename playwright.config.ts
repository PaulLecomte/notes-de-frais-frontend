import { defineConfig, devices } from '@playwright/test'

const PORT = 5115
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
    toHaveScreenshot: { maxDiffPixelRatio: 0.01, animations: 'disabled' },
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `npm run dev -- --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !isCI,
    timeout: 60_000,
  },
})
