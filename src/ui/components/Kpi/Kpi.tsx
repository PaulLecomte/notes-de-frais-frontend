import type { ReactNode } from 'react'
import styles from './Kpi.module.scss'

export interface KpiProps {
  /** Chiffre clé, déjà formaté (montant, pourcentage…). */
  value: ReactNode
  /** Ce que représente le chiffre. */
  label: ReactNode
}

/**
 * Chiffre clé d'un tableau de bord. Rendu en paire terme / définition (<dt>/<dd>)
 * dans une KpiList, pour que libellé et valeur restent associés à la lecture vocale.
 * Le libellé précède le chiffre dans le DOM (ordre imposé par <dl>) mais s'affiche dessous,
 * comme dans la maquette d'origine.
 */
export function Kpi({ value, label }: KpiProps) {
  return (
    <div className={styles.kpi}>
      <dt className={styles.label}>{label}</dt>
      <dd className={styles.value}>{value}</dd>
    </div>
  )
}

/** Grille de chiffres clés. */
export function KpiList({ children }: { children: ReactNode }) {
  return <dl className={styles.list}>{children}</dl>
}
