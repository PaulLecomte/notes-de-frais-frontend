import type { ReactNode } from 'react'
import { Card, formatAmount, Inline } from '@/ui'
import styles from './ClaimTotals.module.scss'

export interface ClaimTotalsProps {
  /** Total déclaré (toutes les lignes). */
  total: number
  /** Montant remboursable (lignes acceptées), affiché une fois la note revue. */
  reimbursable?: number
  /** Action principale de la note (enregistrer la revue…), alignée à droite. */
  action?: ReactNode
}

/** Bas de la note de frais : totaux et action principale. */
export function ClaimTotals({ total, reimbursable, action }: ClaimTotalsProps) {
  return (
    <Card className={styles.totals}>
      <Inline justify="between">
        <span>
          Total déclaré : <strong>{formatAmount(total)}</strong>
        </span>
        {reimbursable !== undefined && (
          <span>
            Remboursable : <strong>{formatAmount(reimbursable)}</strong>
          </span>
        )}
        {action}
      </Inline>
    </Card>
  )
}
