import { accounts, expect, loginAs, logout, test } from './support/fixtures'

test.describe('Authentification et droits', () => {
  test('une page protégée redirige vers la connexion', async ({ page }) => {
    await page.goto('/stats')
    await expect(page).toHaveURL(/\/login$/)
    await expect(page.getByRole('heading', { name: 'Notes de frais' })).toBeVisible()
  })

  test('des identifiants erronés affichent une erreur sans connecter', async ({ page }) => {
    await page.goto('/login')
    await page.getByLabel('Email').fill(accounts.alice.email)
    await page.getByLabel('Mot de passe').fill('mauvais-mot-de-passe')
    await page.getByRole('button', { name: 'Se connecter' }).click()

    await expect(page.getByText('Email ou mot de passe incorrect')).toBeVisible()
    await expect(page).toHaveURL(/\/login$/)
  })

  test('le bouton « Utiliser » remplit le formulaire avec un compte de démonstration', async ({ page }) => {
    await page.goto('/login')
    await page
      .getByRole('row')
      .filter({ hasText: accounts.bob.email })
      .getByRole('button', { name: 'Utiliser' })
      .click()

    await expect(page.getByLabel('Email')).toHaveValue(accounts.bob.email)
    await expect(page.getByLabel('Mot de passe')).toHaveValue(accounts.bob.password)
  })

  test('un salarié ne voit pas le menu Remboursements', async ({ page }) => {
    await loginAs(page, accounts.alice)
    const nav = page.getByRole('navigation')
    await expect(nav.getByRole('link', { name: 'Mes notes' })).toBeVisible()
    await expect(nav.getByRole('link', { name: 'Remboursements' })).toHaveCount(0)
  })

  test('l’admin voit le menu Remboursements et son badge', async ({ page }) => {
    await loginAs(page, accounts.admin)
    await expect(page.getByRole('navigation').getByRole('link', { name: 'Remboursements' })).toBeVisible()
    await expect(page.getByRole('banner').getByText('admin', { exact: true })).toBeVisible()
  })

  test('la déconnexion ramène à la page de connexion et masque l’en-tête', async ({ page }) => {
    await loginAs(page, accounts.alice)
    await logout(page)
    await expect(page.getByRole('button', { name: 'Se connecter' })).toBeVisible()
    await expect(page.getByRole('navigation')).toHaveCount(0)
  })
})
