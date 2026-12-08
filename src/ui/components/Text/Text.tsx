import clsx from 'clsx'
import type { ElementType } from 'react'
import type { PolymorphicProps } from '../../utils/polymorphic'
import styles from './Text.module.scss'

type TextElement = 'span' | 'p' | 'div'

export type TextTone = 'default' | 'muted' | 'danger' | 'success'

export type TextProps<E extends TextElement = 'span'> = PolymorphicProps<
  E,
  {
    /** Couleur sémantique : `muted` pour l'information secondaire, `danger` / `success` pour un état. */
    tone?: TextTone
    size?: 'md' | 'sm'
    weight?: 'regular' | 'strong'
  }
>

/** Texte courant avec une couleur, une taille et une graisse issues des tokens. */
export function Text<E extends TextElement = 'span'>({
  as,
  tone = 'default',
  size = 'md',
  weight = 'regular',
  className,
  ...rest
}: TextProps<E>) {
  // L'élément est choisi à l'exécution : TypeScript ne peut pas relier son ref générique
  const Component = (as ?? 'span') as ElementType
  return (
    <Component
      className={clsx(
        tone !== 'default' && styles[tone],
        size === 'sm' && styles.sm,
        weight === 'strong' && styles.strong,
        className,
      )}
      {...rest}
    />
  )
}
