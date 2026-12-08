// Fonctionnalité « notes de frais » : règles et libellés du domaine, composants métier.
// Les composants métier spécialisent ceux de '@/ui' ; les pages les assemblent.
export * from './components/ClaimStatusBadge'
export * from './components/ClaimStatusFilter'
export * from './components/ClaimSummaryCard'
export * from './components/ClaimTotals'
export * from './components/ExpenseDecisionField'
export * from './components/ExpenseForm'
export * from './components/ExpenseItemCard'
export * from './components/ExpenseItemEditor'
export * from './components/ReceiptPreview'
export * from './components/ReceiptViewer'
export { describeApiError } from './errors'
export { formatDate, formatMonth, formatMonthName, todayIso } from './format'
export {
  CATEGORIES,
  CATEGORY_LABELS,
  CLAIM_STATUS_LABELS,
  CLAIM_STATUS_TONES,
  TEAM_CLAIM_STATUS_LABELS,
} from './labels'
export { ReceiptLoaderContext, useReceiptFile, type ReceiptFile, type ReceiptLoader } from './receipts'
export { capOf, isOverCap } from './rules'
