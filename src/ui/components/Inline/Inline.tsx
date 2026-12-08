import clsx from 'clsx'
import type { ElementType } from 'react'
import type { PolymorphicProps } from '../../utils/polymorphic'
import styles from './Inline.module.scss'

type InlineElement = 'div' | 'footer' | 'li'

export type InlineProps<E extends InlineElement = 'div'> = PolymorphicProps<
  E,
  {
    /** Répartition horizontale : en début de ligne, aux deux extrémités ou en fin de ligne. */
    justify?: 'start' | 'between' | 'end'
  }
>

/** Aligne ses enfants sur une ligne, centrés verticalement, avec retour à la ligne si besoin. */
export function Inline<E extends InlineElement = 'div'>({ as, justify = 'start', className, ...rest }: InlineProps<E>) {
  // L'élément est choisi à l'exécution : TypeScript ne peut pas relier son ref générique
  const Component = (as ?? 'div') as ElementType
  return (
    <Component
      className={clsx(
        styles.inline,
        justify === 'between' && styles.between,
        justify === 'end' && styles.end,
        className,
      )}
      {...rest}
    />
  )
}
