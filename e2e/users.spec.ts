import type { Page } from '@playwright/test'
import { accounts, expect, loginAs, logout, navigateTo, test, waitForData } from './support/fixtures'

// Gestion des comptes par l'admin (API bouchonnée : mêmes règles que UserService).

async function openUsers(page: Page) {
  await loginAs(page, accounts.admin)
  await navigateTo(page, 'Utilisateurs')
}

const usersTable = (page: Page) => page.getByRole('table', { name: 'Utilisateurs' })
const userRow = (page: Page, name: string) => usersTable(page).getByRole('row').filter({ hasText: name })

test.describe('Utilisateurs (admin)', () => {
  test('un salarié n’a pas accès à la gestion des comptes', async ({ page }) => {
    await loginAs(page, accounts.alice)
    await expect(page.getByRole('navigation').getByRole('link', { name: 'Utilisateurs' })).toHaveCount(0)
  })

  test('l’admin crée un compte, qui peut aussitôt se connecter', async ({ page }) => {
    await openUsers(page)
    await page.getByRole('button', { name: 'Nouvel utilisateur' }).click()
    const dialog = page.getByRole('dialog', { name: 'Nouvel utilisateur' })
    await dialog.getByLabel('Nom affiché').fill('Chloé Petit')
    await dialog.getByLabel('E-mail').fill('Chloe@Example.com')
    await dialog.getByLabel('Mot de passe initial').fill('motdepasse123')
    await dialog.getByRole('button', { name: "Créer l'utilisateur" }).click()

    await expect(dialog).toBeHidden()
    await expect(page.getByRole('status')).toHaveText('Compte de Chloé Petit créé.')
    // E-mail enregistré en minuscules, compte actif, rôle Utilisateur
    await expect(userRow(page, 'Chloé Petit')).toContainText('chloe@example.com')
    await expect(userRow(page, 'Chloé Petit')).toContainText('Utilisateur')
    await expect(userRow(page, 'Chloé Petit')).toContainText('Actif')

    await logout(page)
    await loginAs(page, { email: 'chloe@example.com', password: 'motdepasse123', name: 'Chloé Petit' })
    await expect(page.getByRole('banner')).toContainText('Chloé Petit')
  })

  test('un e-mail déjà utilisé est signalé sous le champ', async ({ page }) => {
    await openUsers(page)
    await page.getByRole('button', { name: 'Nouvel utilisateur' }).click()
    const dialog = page.getByRole('dialog', { name: 'Nouvel utilisateur' })
    await dialog.getByLabel('Nom affiché').fill('Autre Alice')
    await dialog.getByLabel('E-mail').fill(accounts.alice.email)
    await dialog.getByLabel('Mot de passe initial').fill('motdepasse123')
    await dialog.getByRole('button', { name: "Créer l'utilisateur" }).click()

    await expect(dialog.getByLabel('E-mail')).toHaveAccessibleDescription('Cet email est déjà utilisé')
    await expect(dialog).toBeVisible()
  })

  test('un compte désactivé ne peut plus se connecter', async ({ page }) => {
    await openUsers(page)
    await userRow(page, 'Bob Durand').getByRole('button', { name: 'Modifier Bob Durand' }).click()
    const dialog = page.getByRole('dialog', { name: 'Modifier Bob Durand' })
    await dialog.getByLabel('Statut du compte').selectOption('disabled')
    await dialog.getByRole('button', { name: 'Enregistrer' }).click()

    await expect(dialog).toBeHidden()
    await expect(userRow(page, 'Bob Durand')).toContainText('Désactivé')

    await logout(page)
    await page.getByLabel('Email').fill(accounts.bob.email)
    await page.getByLabel('Mot de passe').fill(accounts.bob.password)
    await page.getByRole('button', { name: 'Se connecter' }).click()
    await expect(page.getByRole('alert')).toHaveText('Ce compte est désactivé')
  })

  test('la recherche filtre par nom ou e-mail', async ({ page }) => {
    await openUsers(page)
    const search = page.getByRole('searchbox', { name: 'Rechercher un utilisateur' })

    await search.fill('MARC')
    await search.press('Enter')
    await waitForData(page)
    await expect(usersTable(page).getByRole('row')).toHaveCount(2) // en-tête + Marc
    await expect(userRow(page, 'Marc Lefèvre')).toBeVisible()

    await search.fill('personne')
    await page.getByRole('button', { name: 'Rechercher' }).click()
    await expect(page.getByText('Aucun compte ne correspond à « personne ».')).toBeVisible()
  })

  test('la suppression demande confirmation', async ({ page }) => {
    await openUsers(page)
    const deleteBob = userRow(page, 'Bob Durand').getByRole('button', { name: 'Supprimer Bob Durand' })
    const dialog = page.getByRole('dialog', { name: 'Supprimer Bob Durand ?' })

    await deleteBob.click()
    await expect(dialog).toContainText('toutes ses notes de frais')
    await dialog.getByRole('button', { name: 'Annuler' }).click()
    await expect(dialog).toBeHidden()
    await expect(userRow(page, 'Bob Durand')).toBeVisible()

    await deleteBob.click()
    await dialog.getByRole('button', { name: 'Supprimer' }).click()
    await expect(dialog).toBeHidden()
    await expect(page.getByRole('status')).toHaveText('Compte de Bob Durand supprimé.')
    await expect(userRow(page, 'Bob Durand')).toHaveCount(0)
  })

  test('l’admin ne peut ni supprimer son compte ni se retirer ses droits', async ({ page }) => {
    await openUsers(page)
    const me = userRow(page, accounts.admin.name)
    await expect(me).toContainText('(vous)')
    await expect(me.getByRole('button', { name: /^Supprimer/ })).toHaveCount(0)

    await me.getByRole('button', { name: `Modifier ${accounts.admin.name}` }).click()
    const dialog = page.getByRole('dialog', { name: `Modifier ${accounts.admin.name}` })
    await expect(dialog.getByLabel('Rôle')).toBeDisabled()
    await expect(dialog.getByLabel('Statut du compte')).toBeDisabled()
  })
})
