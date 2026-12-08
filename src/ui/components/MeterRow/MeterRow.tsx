import type { ReactNode } from 'react'
import { ProgressBar, type ProgressBarProps } from '../ProgressBar'
import styles from './MeterRow.module.scss'

export interface MeterRowProps {
  /** Libellé de la ligne ; sert aussi de nom accessible à la barre. */
  label: string
  value: number
  /** Valeur de la barre pleine, en général le maximum de la série comparée. */
  max: number
  /** Valeur affichée à droite, déjà formatée (montant, quantité). */
  displayValue: ReactNode
  tone?: ProgressBarProps['tone']
}

/** Ligne de comparaison : libellé, barre proportionnelle, valeur. Plusieurs lignes forment un histogramme. */
export function MeterRow({ label, value, max, displayValue, tone }: MeterRowProps) {
  return (
    <div className={styles.row}>
      <span>{label}</span>
      <ProgressBar value={value} max={max} label={label} tone={tone} />
      <span className={styles.value}>{displayValue}</span>
    </div>
  )
}
