import clsx from 'clsx'
import type { ComponentPropsWithRef } from 'react'
import styles from './Badge.module.scss'

export type BadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info'

export interface BadgeProps extends ComponentPropsWithRef<'span'> {
  /** Couleur sémantique. Le sens doit aussi être porté par le texte, jamais par la seule couleur. */
  tone?: BadgeTone
}

/** Étiquette courte qui qualifie un élément : statut, rôle, alerte. */
export function Badge({ tone = 'neutral', className, ...rest }: BadgeProps) {
  return <span className={clsx(styles.badge, tone !== 'neutral' && styles[tone], className)} {...rest} />
}
