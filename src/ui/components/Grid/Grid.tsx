import clsx from 'clsx'
import type { ComponentPropsWithRef } from 'react'
import styles from './Grid.module.scss'

export interface GridProps extends ComponentPropsWithRef<'div'> {
  /**
   * `auto` : autant de colonnes de 260 px minimum que la largeur le permet.
   * `2` : deux colonnes égales, une seule sous le point de rupture mobile.
   */
  columns?: 'auto' | 2
}

/** Grille responsive de blocs (cartes, formulaires côte à côte). */
export function Grid({ columns = 'auto', className, ...rest }: GridProps) {
  return <div className={clsx(styles.grid, columns === 2 && styles.two, className)} {...rest} />
}
