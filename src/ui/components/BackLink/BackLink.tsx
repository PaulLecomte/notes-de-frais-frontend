import type { ReactNode } from 'react'
import { Link, type To } from 'react-router'
import styles from './BackLink.module.scss'

export interface BackLinkProps {
  /** Page parente (lien explicite plutôt qu'un historique navigateur imprévisible). */
  to: To
  children?: ReactNode
}

/** Lien de retour vers la page parente, en haut de page. La flèche est décorative. */
export function BackLink({ to, children = 'Retour' }: BackLinkProps) {
  return (
    <Link to={to} className={styles.link}>
      <span aria-hidden="true">← </span>
      {children}
    </Link>
  )
}
