import {
  CURRENT_MONTH_LABEL,
  LAST_MONTH,
  accounts,
  decide,
  euros,
  expect,
  expenseCard,
  expenseEditor,
  fillNewExpense,
  loginAs,
  navigateTo,
  openClaimOf,
  submitNewExpense,
  test,
  openMyClaim,
  waitForData,
} from './support/fixtures'

const overCapField = /^Justification du dépassement/

test.describe('Déclaration d’une dépense', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, accounts.alice)
  })

  test('les plafonds repas (25 €) et hôtel (120 €) exigent une justification', async ({ page }) => {
    const category = page.getByLabel('Catégorie')
    const amount = page.getByLabel('Montant TTC (€)')

    await category.selectOption('MEAL')
    await amount.fill('25')
    await expect(page.getByLabel(overCapField)).toHaveCount(0)
    await amount.fill('25.01')
    await expect(page.getByLabel('Justification du dépassement (plafond 25 €)')).toBeVisible()

    await category.selectOption('HOTEL')
    await expect(page.getByLabel(overCapField)).toHaveCount(0)
    await amount.fill('130')
    await expect(page.getByLabel('Justification du dépassement (plafond 120 €)')).toBeVisible()

    await category.selectOption('TRANSPORT')
    await amount.fill('500')
    await expect(page.getByLabel(overCapField)).toHaveCount(0)
  })

  test('une dépense de plus de 3 mois est refusée', async ({ page }) => {
    await fillNewExpense(page, { date: '2026-08-01', category: 'TRANSPORT', amount: 12, description: 'Métro' })
    await submitNewExpense(page)

    await expect(page.getByText('Une dépense de plus de 3 mois ne peut plus être déclarée')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Mes notes de frais' })).toBeVisible()
  })
})

test('une dépense ne peut pas rejoindre une note déjà soumise', async ({ page }) => {
  await loginAs(page, accounts.bob)
  await fillNewExpense(page, { date: `${LAST_MONTH}-20`, category: 'TRANSPORT', amount: 12, description: 'Métro' })
  await submitNewExpense(page)

  await expect(page.getByText(`La note de ${LAST_MONTH} est déjà soumise`)).toBeVisible()
})

test.describe('Note en brouillon', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, accounts.alice)
    await openMyClaim(page, CURRENT_MONTH_LABEL)
  })

  test('modifier le montant d’une dépense met à jour la ligne et le total', async ({ page }) => {
    await expenseCard(page, 'Train Paris – Lille').getByRole('button', { name: 'Modifier' }).click()
    const editor = expenseEditor(page)
    await editor.getByRole('spinbutton').fill('45')
    await editor.getByRole('button', { name: 'Enregistrer' }).click()

    await expect(expenseCard(page, 'Train Paris – Lille')).toContainText(euros('45,00'))
    await expect(page.getByText('Total déclaré')).toContainText(euros('63,90'))
  })

  test('annuler une modification ne change rien', async ({ page }) => {
    await expenseCard(page, 'Train Paris – Lille').getByRole('button', { name: 'Modifier' }).click()
    await expenseEditor(page).getByRole('spinbutton').fill('99')
    await expenseEditor(page).getByRole('button', { name: 'Annuler' }).click()

    await expect(expenseCard(page, 'Train Paris – Lille')).toContainText(euros('42,00'))
  })

  test('supprimer une dépense la retire de la note', async ({ page }) => {
    await expenseCard(page, 'Train Paris – Lille').getByRole('button', { name: 'Supprimer' }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Supprimer' }).click()

    await expect(expenseCard(page, 'Train Paris – Lille')).toHaveCount(0)
    await expect(page.getByText('Total déclaré')).toContainText(euros('18,90'))
  })

  test('un justificatif s’ouvre en grand et se referme', async ({ page }) => {
    await page.getByRole('button', { name: 'Voir le justificatif billet.svg' }).click()
    const dialog = page.getByRole('dialog', { name: 'billet.svg' })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('img', { name: 'Justificatif billet.svg' })).toBeVisible()

    await dialog.getByRole('button', { name: 'Fermer' }).click()
    await expect(dialog).toHaveCount(0)
  })

  test('la modale du justificatif se ferme avec la touche Échap et rend le focus', async ({ page }) => {
    const thumbnail = page.getByRole('button', { name: 'Voir le justificatif billet.svg' })
    await thumbnail.click()
    await expect(page.getByRole('dialog', { name: 'billet.svg' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(thumbnail).toBeFocused()
  })

  // Défaut UX du code d'origine (suppression immédiate), corrigé à l'étape « UX » du refactoring.
  test('la suppression d’une dépense demande une confirmation', async ({ page }) => {
    const card = expenseCard(page, 'Train Paris – Lille')
    const deleteButton = card.getByRole('button', { name: 'Supprimer' })
    const dialog = page.getByRole('dialog', { name: 'Supprimer « Train Paris – Lille » ?' })

    await deleteButton.click()
    await expect(dialog).toContainText('irréversible')
    await dialog.getByRole('button', { name: 'Annuler' }).click()
    await expect(dialog).toBeHidden()
    await expect(card).toBeVisible()

    await deleteButton.click()
    await dialog.getByRole('button', { name: 'Supprimer' }).click()
    await expect(dialog).toBeHidden()
    await expect(card).toHaveCount(0)
  })
})

test.describe('Revue par le manager', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, accounts.marc)
    await navigateTo(page, 'Validation')
  })

  test('un refus sans motif est rejeté', async ({ page }) => {
    await openClaimOf(page, accounts.bob.name)
    await decide(page, 'Dîner déplacement Lyon', 'accept')
    await decide(page, 'Parking', 'refuse', '')
    await page.getByRole('button', { name: 'Enregistrer la revue' }).click()

    await expect(page.getByText('est obligatoire pour une ligne refusée')).toBeVisible()
    await expect(page.getByText(`${accounts.bob.name} · Soumise`)).toBeVisible()
  })

  test('tout refuser rend la note refusée, sans montant remboursable', async ({ page }) => {
    await openClaimOf(page, accounts.bob.name)
    await decide(page, 'Dîner déplacement Lyon', 'refuse', 'Hors mission')
    await decide(page, 'Parking', 'refuse', 'Hors mission')
    await page.getByRole('button', { name: 'Enregistrer la revue' }).click()

    await expect(page.getByText(`${accounts.bob.name} · Refusée`)).toBeVisible()
    await expect(page.getByText('Remboursable')).toContainText(euros('0,00'))
  })

  test('la liste de l’équipe se filtre par statut', async ({ page }) => {
    await expect(page.getByRole('row').filter({ hasText: accounts.bob.name })).toHaveCount(1)

    await page.getByRole('combobox').selectOption('REIMBURSED')
    await waitForData(page)
    await expect(page.getByRole('row').filter({ hasText: accounts.alice.name })).toContainText('Remboursée')
    await expect(page.getByRole('row').filter({ hasText: accounts.bob.name })).toHaveCount(0)
  })
})

test('les statistiques cumulent les dépenses de l’année, hors lignes refusées', async ({ page }) => {
  await loginAs(page, accounts.alice)
  await navigateTo(page, 'Statistiques')

  await expect(page.getByRole('heading', { name: 'Statistiques 2026' })).toBeVisible()
  await expect(page.getByText("Total de l'année")).toBeVisible()
  await expect(page.getByText(euros('195,90'))).toBeVisible() // 18,90 + 42 + 135

  await page.getByRole('button', { name: '← 2025' }).click()
  await waitForData(page)
  await expect(page.getByText('Aucune dépense en 2025.')).toBeVisible()
})
