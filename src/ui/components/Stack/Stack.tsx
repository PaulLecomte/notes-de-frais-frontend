import clsx from 'clsx'
import type { ElementType } from 'react'
import type { PolymorphicProps } from '../../utils/polymorphic'
import styles from './Stack.module.scss'

type StackElement = 'div' | 'form' | 'section' | 'ul' | 'ol'

export type StackProps<E extends StackElement = 'div'> = PolymorphicProps<
  E,
  {
    /** Espace entre les éléments : `md` (1 rem) ou `sm` (0,5 rem). */
    gap?: 'md' | 'sm'
  }
>

/** Empile ses enfants verticalement, avec un espacement régulier. */
export function Stack<E extends StackElement = 'div'>({ as, gap = 'md', className, ...rest }: StackProps<E>) {
  // L'élément est choisi à l'exécution : TypeScript ne peut pas relier son ref générique
  const Component = (as ?? 'div') as ElementType
  const isList = as === 'ul' || as === 'ol'
  return (
    <Component className={clsx(styles.stack, gap === 'sm' && styles.sm, isList && styles.list, className)} {...rest} />
  )
}
