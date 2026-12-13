import { FakeBackend } from '../support/fakeBackend'
import { accounts, expect, loginAs, test } from '../support/fixtures'

// Application en mode http face au faux backend : GET /api/expenses/team/reports n'y est pas simulée
// et répond 501, ce qui reproduit un échec de chargement côté serveur.

test('une erreur de chargement remplace l’indicateur « Chargement… »', async ({ page }) => {
  await FakeBackend.start(page)
  await loginAs(page, accounts.alice)

  await page.getByRole('navigation').getByRole('link', { name: 'Validation' }).click()

  await expect(page.getByRole('alert')).toContainText("n'est pas simulée par le faux backend")
  await expect(page.getByText('Chargement…')).toHaveCount(0)
})
