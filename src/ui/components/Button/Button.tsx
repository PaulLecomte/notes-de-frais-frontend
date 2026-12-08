import type { ComponentPropsWithRef } from 'react'
import { buttonClassName, type ButtonStyleProps } from './buttonClassName'

export interface ButtonProps extends ComponentPropsWithRef<'button'>, ButtonStyleProps {
  /** Action en cours : désactive le bouton et l'annonce aux technologies d'assistance (aria-busy). */
  loading?: boolean
}

/**
 * Bouton d'action. Le type par défaut est `button` (et non `submit` comme en HTML) :
 * un bouton de formulaire doit le dire explicitement avec `type="submit"`.
 */
export function Button({ variant, size, loading = false, type = 'button', disabled, className, ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClassName({ variant, size }, className)}
      {...rest}
    />
  )
}
