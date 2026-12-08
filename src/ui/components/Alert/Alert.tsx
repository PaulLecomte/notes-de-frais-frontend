import clsx from 'clsx'
import type { ComponentPropsWithRef } from 'react'
import styles from './Alert.module.scss'

export type AlertTone = 'error' | 'warning' | 'success' | 'info'

export interface AlertProps extends ComponentPropsWithRef<'div'> {
  tone: AlertTone
}

/**
 * Message d'état dans la page.
 * Erreur et avertissement sont annoncés immédiatement aux lecteurs d'écran (role="alert") ;
 * succès et information poliment, sans interrompre (role="status").
 */
export function Alert({ tone, className, ...rest }: AlertProps) {
  const role = tone === 'error' || tone === 'warning' ? 'alert' : 'status'
  return <div role={role} className={clsx(styles.alert, styles[tone], className)} {...rest} />
}
