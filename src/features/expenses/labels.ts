import type { BadgeTone } from '@/ui'
import type { Category, ClaimStatus } from '@/mocks/api'

/** Catégories dans l'ordre d'affichage (listes déroulantes, statistiques). */
export const CATEGORIES: ReadonlyArray<Category> = ['MEAL', 'HOTEL', 'TRANSPORT', 'OTHER']

export const CATEGORY_LABELS: Record<Category, string> = {
  MEAL: 'Repas',
  HOTEL: 'Hôtel',
  TRANSPORT: 'Transport',
  OTHER: 'Autre',
}

/** Statut d'une note, du point de vue de son auteur. */
export const CLAIM_STATUS_LABELS: Record<ClaimStatus, string> = {
  DRAFT: 'Brouillon',
  SUBMITTED: 'Soumise',
  VALIDATED: 'Validée',
  REJECTED: 'Refusée',
  REIMBURSED: 'Remboursée',
}

/** Statut d'une note, du point de vue du manager : une note soumise attend sa validation. */
export const TEAM_CLAIM_STATUS_LABELS: Record<ClaimStatus, string> = {
  ...CLAIM_STATUS_LABELS,
  SUBMITTED: 'À valider',
}

export const CLAIM_STATUS_TONES: Record<ClaimStatus, BadgeTone> = {
  DRAFT: 'neutral',
  SUBMITTED: 'info',
  VALIDATED: 'success',
  REJECTED: 'danger',
  REIMBURSED: 'accent',
}
