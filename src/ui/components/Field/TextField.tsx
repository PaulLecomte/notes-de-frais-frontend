import type { ComponentPropsWithRef } from 'react'
import { Field, type FieldOwnProps } from './Field'

export type TextFieldProps = FieldOwnProps &
  Omit<ComponentPropsWithRef<'input'>, 'className' | 'type'> & {
    type?: 'text' | 'email' | 'password' | 'number' | 'date' | 'search' | 'tel' | 'url'
  }

/** Champ de saisie sur une ligne (texte, e-mail, mot de passe, nombre, date). */
export function TextField({ label, hint, error, fullWidth, id, type = 'text', ...input }: TextFieldProps) {
  return (
    <Field id={id} label={label} hint={hint} error={error} fullWidth={fullWidth}>
      {(control) => <input type={type} {...input} {...control} />}
    </Field>
  )
}
