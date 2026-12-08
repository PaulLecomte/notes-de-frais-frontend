import { test as base, expect, type Locator, type Page } from '@playwright/test'

/**
 * Comptes de démonstration (données de src/mocks/data.ts).
 * Les données du bouchon vivent en mémoire : un rechargement de page les réinitialise
 * et déconnecte l'utilisateur. Dans un test, on navigue donc par les liens, jamais par page.goto
 * une fois connecté.
 */
export const accounts = {
  admin: { email: 'admin@example.com', password: 'admin123', name: 'Admin Démo' },
  marc: { email: 'marc@example.com', password: 'marc123', name: 'Marc Lefèvre' },
  alice: { email: 'alice@example.com', password: 'alice123', name: 'Alice Martin' },
  bob: { email: 'bob@example.com', password: 'bob123', name: 'Bob Durand' },
} as const

/** Un compte de démonstration, ou un compte créé pendant un test. */
export interface Account {
  readonly email: string
  readonly password: string
  readonly name: string
}

/**
 * Date figée : les données de démo sont calculées à partir du mois courant et la règle
 * « pas de dépense de plus de 3 mois » dépend du jour. Sans horloge fixe, les tests et les captures
 * changeraient d'un jour à l'autre.
 */
export const FIXED_NOW = new Date('2026-12-10T10:00:00+01:00')
export const CURRENT_MONTH = '2026-12'
export const CURRENT_MONTH_LABEL = 'décembre 2026'
export const LAST_MONTH = '2026-11'

/** Plus petit PNG valide (1 × 1 px), utilisé comme justificatif. */
export const receiptPng = {
  name: 'ticket.png',
  mimeType: 'image/png',
  buffer: Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
    'base64',
  ),
}

export const test = base.extend({
  page: async ({ page }, use) => {
    await page.clock.setFixedTime(FIXED_NOW)
    await use(page)
  },
})

export { expect }

// ---------- actions métier ----------

export async function loginAs(page: Page, account: Account): Promise<void> {
  if (!page.url().includes('/login')) await page.goto('/login')
  await page.getByLabel('Email').fill(account.email)
  await page.getByLabel('Mot de passe').fill(account.password)
  await page.getByRole('button', { name: 'Se connecter' }).click()
  await expect(page.getByRole('button', { name: 'Déconnexion' })).toBeVisible()
}

export async function logout(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Déconnexion' }).click()
  await expect(page).toHaveURL(/\/login$/)
}

/** Change d'utilisateur sans recharger la page, pour conserver les données du bouchon. */
export async function switchUser(page: Page, account: Account): Promise<void> {
  await logout(page)
  await loginAs(page, account)
}

export async function navigateTo(
  page: Page,
  link: 'Mes notes' | 'Validation' | 'Statistiques' | 'Remboursements' | 'Utilisateurs',
): Promise<void> {
  const navLink = page.getByRole('navigation').getByRole('link', { name: link, exact: true })
  await navLink.click()
  // D'abord la nouvelle page (lien actif), ensuite la fin de son chargement : sinon waitForData
  // pourrait conclure trop tôt, sur l'ancienne page qui n'affichait pas de chargement.
  await expect(navLink).toHaveAttribute('aria-current', 'page')
  await waitForData(page)
}

/** Attend l'affichage complet du détail d'une note, après un clic qui l'ouvre. */
export async function waitForClaimPage(page: Page): Promise<void> {
  await expect(page.getByRole('heading', { level: 1, name: /^Note de / })).toBeVisible()
  await waitForData(page)
}

/** Ouvre une de mes notes depuis la page Mes notes, par son mois (« décembre 2026 »). */
export async function openMyClaim(page: Page, monthLabel: string): Promise<void> {
  await waitForData(page)
  await page.getByRole('link', { name: new RegExp(monthLabel) }).click()
  await waitForClaimPage(page)
}

/**
 * Attend la fin des chargements (le bouchon simule 200 à 500 ms de latence) : plus de « Chargement… »,
 * ni d'élément occupé (aria-busy), comme une vignette dont le justificatif se télécharge.
 */
export async function waitForData(page: Page): Promise<void> {
  await expect(page.getByText('Chargement…')).toHaveCount(0)
  await expect(page.locator('[aria-busy="true"]')).toHaveCount(0)
}

export interface NewExpense {
  date?: string
  category: 'MEAL' | 'HOTEL' | 'TRANSPORT' | 'OTHER'
  amount: number
  description: string
  justification?: string
}

/** Remplit le formulaire « Nouvelle dépense » de la page Mes notes, sans l'envoyer. */
export async function fillNewExpense(page: Page, expense: NewExpense): Promise<void> {
  if (expense.date) await page.getByLabel('Date', { exact: true }).fill(expense.date)
  await page.getByLabel('Catégorie').selectOption(expense.category)
  await page.getByLabel('Montant TTC (€)').fill(String(expense.amount))
  await page.getByLabel(/^Justificatif/).setInputFiles(receiptPng)
  await page.getByLabel('Description').fill(expense.description)
  if (expense.justification !== undefined) {
    await page.getByLabel(/^Justification du dépassement/).fill(expense.justification)
  }
}

export async function submitNewExpense(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Ajouter à la note du mois' }).click()
}

/** Carte d'une dépense dans le détail d'une note (élément de la liste des dépenses). */
export function expenseCard(page: Page, description: string): Locator {
  return page.getByRole('listitem').filter({ hasText: description })
}

/** Carte de la dépense en cours de modification (une seule à la fois). */
export function expenseEditor(page: Page): Locator {
  return page.getByRole('listitem').filter({ has: page.getByRole('button', { name: 'Enregistrer' }) })
}

/** Ouvre une note depuis la liste de l'équipe (page Validation) ou des remboursements. */
export async function openClaimOf(page: Page, employeeName: string, month?: string): Promise<void> {
  const rows = page.getByRole('row').filter({ hasText: employeeName })
  const row = month ? rows.filter({ hasText: month }) : rows
  await row.getByRole('link', { name: employeeName }).click()
  await waitForClaimPage(page)
}

/** Décision du manager sur une ligne ; un refus exige un motif. */
export async function decide(page: Page, description: string, decision: 'accept' | 'refuse', reason = '') {
  const card = expenseCard(page, description)
  if (decision === 'accept') {
    await card.getByRole('radio', { name: 'Accepter' }).check()
  } else {
    await card.getByRole('radio', { name: 'Refuser' }).check()
    await card.getByPlaceholder('Motif du refus').fill(reason)
  }
}

/** Montant formaté en euros (fr-FR) : l'espace avant « € » est insécable, d'où \s. */
export function euros(amount: string): RegExp {
  return new RegExp(`${amount.replace(/[.,]/g, (c) => `\\${c}`)}\\s€`)
}
