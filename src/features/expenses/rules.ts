import { CAPS, type Category } from '@/mocks/api'

/** Plafond d'une catégorie en euros, ou null si la catégorie n'est pas plafonnée. */
export function capOf(category: Category): number | null {
  return CAPS[category]
}

/** Une dépense au-delà du plafond de sa catégorie doit être justifiée. */
export function isOverCap(category: Category, amount: number): boolean {
  const cap = capOf(category)
  return cap !== null && amount > cap
}
