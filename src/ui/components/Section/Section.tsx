import clsx from 'clsx'
import { useId, type ComponentPropsWithRef, type ReactNode } from 'react'
import styles from './Section.module.scss'

export interface SectionProps extends Omit<ComponentPropsWithRef<'section'>, 'title'> {
  /**
   * Titre de niveau 2. Avec un titre, la section est une région nommée (landmark) ;
   * sans titre, une <section> sans nom n'est qu'un bloc espacé pour les technologies d'assistance.
   */
  title?: ReactNode
}

/** Bloc de page séparé du précédent par un grand espacement vertical. */
export function Section({ title, className, children, ...rest }: SectionProps) {
  const titleId = useId()
  const hasTitle = title !== undefined
  return (
    <section aria-labelledby={hasTitle ? titleId : undefined} className={clsx(styles.section, className)} {...rest}>
      {hasTitle && (
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
      )}
      {children}
    </section>
  )
}
