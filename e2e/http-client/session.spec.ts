import { ACCESS_TTL_S, FakeBackend } from '../support/fakeBackend'
import { accounts, expect, FIXED_NOW, loginAs, logout, navigateTo, test } from '../support/fixtures'

// Application en mode http (le vrai client), face au faux backend de support/fakeBackend.ts.

test.describe('Session : jeton d’accès de 15 minutes et renouvellement', () => {
  let backend: FakeBackend

  test.beforeEach(async ({ page }) => {
    backend = await FakeBackend.start(page)
    await loginAs(page, accounts.alice)
    await expect(page.getByText("Aucune note pour l'instant.")).toBeVisible()
    expect(backend.takeCalls()).toEqual(['POST /api/auth/login - → 200', 'GET /api/expenses/reports/me access-1 → 200'])
  })

  test('un jeton refusé est renouvelé et la requête rejouée, sans déconnecter', async ({ page }) => {
    backend.expireAccessTokens()

    await navigateTo(page, 'Statistiques')

    await expect(page.getByText("Total de l'année")).toBeVisible()
    expect(backend.takeCalls()).toEqual([
      'GET /api/expenses/stats access-1 → 401',
      'POST /api/auth/refresh - → 200',
      'GET /api/expenses/stats access-2 → 200',
    ])
  })

  test('un jeton sur le point d’expirer est renouvelé avant la requête', async ({ page }) => {
    // 14 min 45 s plus tard : il reste 15 s au jeton d'accès, sous la marge de 30 s
    await page.clock.setFixedTime(FIXED_NOW.getTime() + (ACCESS_TTL_S - 15) * 1000)

    await navigateTo(page, 'Statistiques')

    await expect(page.getByText("Total de l'année")).toBeVisible()
    expect(backend.takeCalls()).toEqual(['POST /api/auth/refresh - → 200', 'GET /api/expenses/stats access-2 → 200'])
  })

  test('une session perdue renvoie à la connexion, puis à la page demandée', async ({ page }) => {
    backend.revokeSession()

    await page.getByRole('navigation').getByRole('link', { name: 'Statistiques' }).click()

    await expect(page).toHaveURL(/\/login$/)
    await expect(page.getByRole('status')).toHaveText('Votre session a expiré. Reconnectez-vous pour continuer.')
    expect(backend.takeCalls()).toEqual(['GET /api/expenses/stats access-1 → 401', 'POST /api/auth/refresh - → 401'])

    await loginAs(page, accounts.alice)
    await expect(page).toHaveURL(/\/stats$/)
    await expect(page.getByText("Total de l'année")).toBeVisible()

    // Une déconnexion volontaire n'est pas une expiration : pas de message
    await logout(page)
    await expect(page.getByRole('status')).toHaveCount(0)
  })
})
