import clsx from 'clsx'
import styles from './Button.module.scss'

export type ButtonVariant = 'secondary' | 'primary' | 'danger' | 'ghost'
export type ButtonSize = 'md' | 'sm'

export interface ButtonStyleProps {
  /** Importance visuelle : `primary` pour l'action principale de l'écran (une seule). */
  variant?: ButtonVariant
  size?: ButtonSize
}

/** Classes d'un bouton, partagées par Button (<button>) et ButtonLink (<a>). */
export function buttonClassName({ variant = 'secondary', size = 'md' }: ButtonStyleProps, className?: string): string {
  return clsx(styles.button, variant !== 'secondary' && styles[variant], size === 'sm' && styles.sm, className)
}
