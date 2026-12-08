import clsx from 'clsx'
import type { ComponentPropsWithRef, ElementType } from 'react'
import { Link, type LinkProps } from 'react-router'
import type { PolymorphicProps } from '../../utils/polymorphic'
import styles from './Card.module.scss'

type CardElement = 'div' | 'section' | 'article' | 'form' | 'li'

export type CardProps<E extends CardElement = 'div'> = PolymorphicProps<E>

/** Surface blanche qui regroupe un contenu (bloc de formulaire, ligne de liste, résumé). */
export function Card<E extends CardElement = 'div'>({ as, className, ...rest }: CardProps<E>) {
  // L'élément est choisi à l'exécution : TypeScript ne peut pas relier son ref générique
  const Component = (as ?? 'div') as ElementType
  return <Component className={clsx(styles.card, className)} {...rest} />
}

/** Carte entièrement cliquable qui mène à une page de l'application. */
export function CardLink({ className, ...rest }: LinkProps) {
  return <Link className={clsx(styles.card, styles.link, className)} {...rest} />
}

/** Titre d'une carte (texte en gras, sans niveau de titre). */
export function CardTitle({ className, ...rest }: ComponentPropsWithRef<'div'>) {
  return <div className={clsx(styles.title, className)} {...rest} />
}

/** Ligne d'informations secondaires d'une carte (date, catégorie, montant…). */
export function CardMeta({ className, ...rest }: ComponentPropsWithRef<'div'>) {
  return <div className={clsx(styles.meta, className)} {...rest} />
}
