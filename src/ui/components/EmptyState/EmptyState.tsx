import type { ReactNode } from 'react'
import styles from './EmptyState.module.scss'

export interface EmptyStateProps {
  /** Message expliquant l'absence de données, éventuellement suivi d'un lien d'action. */
  children: ReactNode
}

/** Zone affichée à la place d'une liste vide. */
export function EmptyState({ children }: EmptyStateProps) {
  return <div className={styles.empty}>{children}</div>
}
