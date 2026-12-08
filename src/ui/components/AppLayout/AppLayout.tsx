import clsx from 'clsx'
import type { ReactNode } from 'react'
import { NavLink } from 'react-router'
import styles from './AppLayout.module.scss'

export interface AppNavItem {
  to: string
  label: string
  /** Actif seulement sur l'URL exacte (utile pour la page d'accueil « / »). */
  end?: boolean
}

export interface AppLayoutProps {
  /** Nom de l'application, en haut à gauche. */
  brand: ReactNode
  /** Entrées du menu principal ; la page courante est mise en évidence (aria-current="page"). */
  navigation: ReadonlyArray<AppNavItem>
  /** Zone à droite de l'en-tête : utilisateur connecté, déconnexion. */
  actions?: ReactNode
  children: ReactNode
}

/** Gabarit des pages connectées : en-tête fixe avec menu, puis contenu centré. */
export function AppLayout({ brand, navigation, actions, children }: AppLayoutProps) {
  return (
    <div>
      <header className={styles.header}>
        <div className={styles.brand}>{brand}</div>
        <nav className={styles.nav} aria-label="Menu principal">
          {navigation.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => clsx(styles.navLink, isActive && styles.active)}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        {actions && <div className={styles.actions}>{actions}</div>}
      </header>
      <main className={styles.main}>{children}</main>
    </div>
  )
}
