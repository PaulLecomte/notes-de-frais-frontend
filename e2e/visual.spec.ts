import { type Page } from '@playwright/test'
import {
  CURRENT_MONTH_LABEL,
  accounts,
  expect,
  loginAs,
  navigateTo,
  openClaimOf,
  openMyClaim,
  test,
  waitForData,
} from './support/fixtures'

/**
 * Non-régression visuelle : la consigne impose de ne pas changer le visuel des écrans existants.
 * Les captures de référence ont été prises sur le code d'origine, avant tout refactoring ;
 * chaque étape de la migration vers le design system doit les laisser identiques.
 *
 * Les captures dépendent du système (polices) : elles sont suffixées par plateforme (-win32, -linux…).
 * Mise à jour volontaire, et seulement si le changement visuel est voulu : npm run test:e2e:update
 */

async function expectScreen(page: Page, name: string) {
  await waitForData(page)
  // Les justificatifs arrivent après les données (téléchargement authentifié, puis URL blob:) :
  // on attend que chaque image soit chargée et décodée, sinon la capture peut saisir une vignette
  // encore en cours de rendu.
  await page.waitForFunction(() => [...document.images].every((image) => image.complete && image.naturalWidth > 0))
  await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode())))
  await expect(page).toHaveScreenshot(`${name}.png`, { fullPage: true })
}

async function openCurrentClaim(page: Page) {
  await openMyClaim(page, CURRENT_MONTH_LABEL)
}

test.describe('Écrans de référence (bureau)', () => {
  test('connexion', async ({ page }) => {
    await page.goto('/login')
    await expectScreen(page, 'login')
  })

  test('connexion en erreur', async ({ page }) => {
    await page.goto('/login')
    await page.getByLabel('Email').fill(accounts.alice.email)
    await page.getByLabel('Mot de passe').fill('faux')
    await page.getByRole('button', { name: 'Se connecter' }).click()
    await expect(page.getByText('Email ou mot de passe incorrect')).toBeVisible()
    await expectScreen(page, 'login-error')
  })

  test('mes notes', async ({ page }) => {
    await loginAs(page, accounts.alice)
    await expectScreen(page, 'my-claims')
  })

  test('mes notes, dépense au-delà du plafond', async ({ page }) => {
    await loginAs(page, accounts.alice)
    await page.getByLabel('Montant TTC (€)').fill('30')
    await expect(page.getByLabel(/^Justification du dépassement/)).toBeVisible()
    await expectScreen(page, 'my-claims-over-cap')
  })

  test('détail d’une note en brouillon', async ({ page }) => {
    await loginAs(page, accounts.alice)
    await openCurrentClaim(page)
    await expectScreen(page, 'claim-draft')
  })

  test('modification d’une dépense', async ({ page }) => {
    await loginAs(page, accounts.alice)
    await openCurrentClaim(page)
    await page.getByRole('button', { name: 'Modifier' }).first().click()
    await expectScreen(page, 'claim-draft-editing')
  })

  test('justificatif en grand', async ({ page }) => {
    await loginAs(page, accounts.alice)
    await openCurrentClaim(page)
    await page.getByRole('button', { name: 'Voir le justificatif billet.svg' }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await expectScreen(page, 'receipt-modal')
  })

  test('notes de l’équipe', async ({ page }) => {
    await loginAs(page, accounts.marc)
    await navigateTo(page, 'Validation')
    await expectScreen(page, 'review-list')
  })

  test('revue d’une note par le manager', async ({ page }) => {
    await loginAs(page, accounts.marc)
    await navigateTo(page, 'Validation')
    await openClaimOf(page, accounts.bob.name)
    await page.getByRole('radio', { name: 'Accepter' }).first().check()
    await page.getByRole('radio', { name: 'Refuser' }).last().check()
    await expectScreen(page, 'claim-review')
  })

  test('statistiques', async ({ page }) => {
    await loginAs(page, accounts.alice)
    await navigateTo(page, 'Statistiques')
    await expectScreen(page, 'stats')
  })

  test('remboursements', async ({ page }) => {
    await loginAs(page, accounts.admin)
    await navigateTo(page, 'Remboursements')
    await expectScreen(page, 'reimbursements')
  })

  test('utilisateurs', async ({ page }) => {
    await loginAs(page, accounts.admin)
    await navigateTo(page, 'Utilisateurs')
    await expectScreen(page, 'users')
  })
})

test.describe('Écrans de référence (mobile)', () => {
  test.use({ viewport: { width: 375, height: 812 } })

  test('connexion', async ({ page }) => {
    await page.goto('/login')
    await expectScreen(page, 'mobile-login')
  })

  test('mes notes', async ({ page }) => {
    await loginAs(page, accounts.alice)
    await expectScreen(page, 'mobile-my-claims')
  })

  test('détail d’une note', async ({ page }) => {
    await loginAs(page, accounts.alice)
    await openCurrentClaim(page)
    await expectScreen(page, 'mobile-claim-draft')
  })
})
