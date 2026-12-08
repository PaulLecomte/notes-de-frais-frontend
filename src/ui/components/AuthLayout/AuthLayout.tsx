import type { ReactNode } from 'react'
import styles from './AuthLayout.module.scss'

export interface AuthLayoutProps {
  /** Titre de la page (h1), en général le nom de l'application. */
  title: ReactNode
  subtitle?: ReactNode
  /** Formulaire et contenus de la carte, espacés verticalement. */
  children: ReactNode
}

/** Gabarit des pages publiques (connexion) : carte centrée sur un fond dégradé. */
export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <main className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.title}>{title}</h1>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        {children}
      </div>
    </main>
  )
}
