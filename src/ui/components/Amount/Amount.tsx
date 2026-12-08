import clsx from 'clsx'
import type { ComponentPropsWithRef } from 'react'
import styles from './Amount.module.scss'
import { formatAmount } from './formatAmount'

export interface AmountProps extends Omit<ComponentPropsWithRef<'span'>, 'children'> {
  /** Montant en unités (euros), pas en centimes. */
  value: number
  /** Code ISO 4217. */
  currency?: string
  /** Met le montant en avant (total, montant d'une ligne). */
  strong?: boolean
}

/**
 * Montant monétaire : formaté en français, chiffres à chasse fixe pour s'aligner en colonne,
 * jamais coupé en fin de ligne. Pour un montant au milieu d'une phrase, utiliser formatAmount().
 */
export function Amount({ value, currency = 'EUR', strong = false, className, ...rest }: AmountProps) {
  return (
    <span className={clsx(styles.amount, strong && styles.strong, className)} {...rest}>
      {formatAmount(value, currency)}
    </span>
  )
}
