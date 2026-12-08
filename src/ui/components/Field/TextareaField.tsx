import type { ComponentPropsWithRef } from 'react'
import { Field, type FieldOwnProps } from './Field'

export type TextareaFieldProps = FieldOwnProps & Omit<ComponentPropsWithRef<'textarea'>, 'className'>

/** Zone de texte sur plusieurs lignes, redimensionnable en hauteur. */
export function TextareaField({ label, hint, error, fullWidth, id, ...textarea }: TextareaFieldProps) {
  return (
    <Field id={id} label={label} hint={hint} error={error} fullWidth={fullWidth}>
      {(control) => <textarea {...textarea} {...control} />}
    </Field>
  )
}
