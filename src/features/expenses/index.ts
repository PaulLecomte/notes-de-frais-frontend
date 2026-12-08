// Fonctionnalité « notes de frais » : règles et libellés du domaine, composants métier.
// Les composants métier spécialisent ceux de '@/ui' ; les pages les assemblent.
export * from './components/ClaimStatusBadge'
export * from './components/ClaimSummaryCard'
export * from './components/ExpenseForm'
export * from './components/ReceiptPreview'
export { describeApiError } from './errors'
export { formatDate, formatMonth, formatMonthName, todayIso } from './format'
export {
  CATEGORIES,
  CATEGORY_LABELS,
  CLAIM_STATUS_LABELS,
  CLAIM_STATUS_TONES,
  TEAM_CLAIM_STATUS_LABELS,
} from './labels'
export { capOf, isOverCap } from './rules'
