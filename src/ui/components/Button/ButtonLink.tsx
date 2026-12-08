import type { ComponentPropsWithRef } from 'react'
import { buttonClassName, type ButtonStyleProps } from './buttonClassName'

export interface ButtonLinkProps extends ComponentPropsWithRef<'a'>, ButtonStyleProps {
  href: string
}

/**
 * Lien qui a l'apparence d'un bouton (ouvrir un fichier, aller sur un autre site).
 * Il navigue : pour déclencher une action, utiliser Button.
 * Un lien externe (`target="_blank"`) reçoit automatiquement `rel="noreferrer"`.
 */
export function ButtonLink({ variant, size, className, target, rel, children, ...rest }: ButtonLinkProps) {
  return (
    <a
      target={target}
      rel={rel ?? (target === '_blank' ? 'noreferrer' : undefined)}
      className={buttonClassName({ variant, size }, className)}
      {...rest}
    >
      {children}
    </a>
  )
}
