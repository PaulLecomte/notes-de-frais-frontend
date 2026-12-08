import type { ReactNode } from 'react'
import styles from './VisuallyHidden.module.scss'

/** Texte invisible à l'écran mais lu par les lecteurs d'écran (libellé d'icône, précision de contexte). */
export function VisuallyHidden({ children }: { children: ReactNode }) {
  return <span className={styles.hidden}>{children}</span>
}
