import type { ComponentPropsWithRef, ElementType } from 'react'

/**
 * Props d'un composant dont l'élément HTML rendu est choisi par l'appelant (prop `as`).
 * Les props natives de l'élément choisi sont typées : <Stack as="form" onSubmit={…}> est valide,
 * <Stack as="div" onSubmit={…}> aussi (événement natif), mais pas une prop inconnue.
 */
export type PolymorphicProps<E extends ElementType, Own = object> = Own & { as?: E } & Omit<
    ComponentPropsWithRef<E>,
    keyof Own | 'as'
  >
