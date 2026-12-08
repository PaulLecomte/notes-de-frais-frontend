import {
  CURRENT_MONTH,
  CURRENT_MONTH_LABEL,
  accounts,
  decide,
  euros,
  expect,
  expenseCard,
  fillNewExpense,
  loginAs,
  navigateTo,
  openClaimOf,
  submitNewExpense,
  switchUser,
  test,
  waitForData,
} from './support/fixtures'

/**
 * Parcours critique de l'application, de bout en bout et à travers les trois rôles :
 * le salarié déclare et soumet, le manager valide ligne par ligne, la comptabilité rembourse.
 */
test('une note de frais suit tout son cycle : déclaration, soumission, revue, remboursement', async ({ page }) => {
  await test.step('Alice déclare une dépense au-delà du plafond, avec justification', async () => {
    await page.goto('/')
    await expect(page).toHaveURL(/\/login$/)
    await loginAs(page, accounts.alice)
    await expect(page.getByRole('heading', { name: 'Mes notes de frais' })).toBeVisible()

    await fillNewExpense(page, {
      category: 'MEAL',
      amount: 30,
      description: 'Dîner client à Nantes',
      justification: 'Dîner avec trois clients',
    })
    await submitNewExpense(page)
    await waitForData(page)

    await expect(page.getByRole('heading', { name: `Note de ${CURRENT_MONTH_LABEL}` })).toBeVisible()
    const card = expenseCard(page, 'Dîner client à Nantes')
    await expect(card).toContainText('au-delà du plafond')
    await expect(card).toContainText('Justification : Dîner avec trois clients')
    await expect(page.getByText('Total déclaré')).toContainText(euros('90,90')) // 18,90 + 42 + 30
  })

  await test.step('Alice soumet sa note, qui n’est plus modifiable', async () => {
    await page.getByRole('button', { name: 'Soumettre au manager' }).click()
    await expect(page.getByText(`${accounts.alice.name} · Soumise`)).toBeVisible()
    await expect(page.getByRole('button', { name: 'Soumettre au manager' })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Modifier' })).toHaveCount(0)
  })

  await test.step('Marc, son manager, accepte deux lignes et en refuse une avec un motif', async () => {
    await switchUser(page, accounts.marc)
    await navigateTo(page, 'Validation')
    await openClaimOf(page, accounts.alice.name)

    const saveReview = page.getByRole('button', { name: 'Enregistrer la revue' })
    await expect(saveReview).toBeDisabled() // une décision est attendue pour chaque ligne

    await decide(page, 'Dîner client à Nantes', 'accept')
    await decide(page, 'Train Paris – Lille', 'accept')
    await decide(page, 'Déjeuner avec un client', 'refuse', 'Doublon avec la note de novembre')
    await expect(saveReview).toBeEnabled()
    await saveReview.click()

    await expect(page.getByText(`${accounts.alice.name} · Validée · revue par ${accounts.marc.name}`)).toBeVisible()
    await expect(expenseCard(page, 'Déjeuner avec un client')).toContainText(
      'Refusée : Doublon avec la note de novembre',
    )
    await expect(page.getByText('Remboursable')).toContainText(euros('72,00')) // 30 + 42
  })

  await test.step('La comptabilité rembourse la note validée', async () => {
    await switchUser(page, accounts.admin)
    await navigateTo(page, 'Remboursements')

    // Alice a aussi une note de novembre, déjà remboursée : on cible la ligne du mois courant
    const row = page.getByRole('row').filter({ hasText: accounts.alice.name }).filter({ hasText: CURRENT_MONTH })
    await expect(row).toContainText(euros('72,00'))
    await row.getByRole('button', { name: 'Marquer remboursée' }).click()

    await expect(page.getByText('Rien à rembourser.')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'À rembourser (0)' })).toBeVisible()
  })

  await test.step('Alice voit sa note remboursée', async () => {
    await switchUser(page, accounts.alice)
    await waitForData(page)
    await expect(page.getByRole('link', { name: new RegExp(CURRENT_MONTH_LABEL) })).toContainText('Remboursée')
  })
})
