import type { ComponentPropsWithRef, ReactNode } from 'react'
import styles from './Radio.module.scss'

export interface RadioProps extends Omit<ComponentPropsWithRef<'input'>, 'type' | 'className'> {
  /** Libellé cliquable, à droite du bouton. */
  label: ReactNode
}

/** Bouton radio avec son libellé. À regrouper dans un RadioGroup pour nommer la question posée. */
export function Radio({ label, ...input }: RadioProps) {
  return (
    <label className={styles.radio}>
      <input type="radio" className={styles.input} {...input} />
      {label}
    </label>
  )
}
