import type { ReactNode } from 'react'
import styles from './PageHeader.module.scss'

export interface PageHeaderProps {
  /** Titre de la page (h1) : un seul par page. */
  title: ReactNode
  /** Phrase d'explication sous le titre. */
  description?: ReactNode
  /** Actions ou filtres de la page, alignés à droite. */
  actions?: ReactNode
}

/** En-tête de page : titre, description et actions. */
export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <div className={styles.header}>
      <div>
        <h1>{title}</h1>
        {description && <p className={styles.description}>{description}</p>}
      </div>
      {actions}
    </div>
  )
}
