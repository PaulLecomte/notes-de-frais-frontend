import type { ComponentPropsWithRef } from 'react'
import { Field, type FieldOwnProps } from './Field'

export type FileFieldProps = FieldOwnProps &
  Omit<ComponentPropsWithRef<'input'>, 'className' | 'type' | 'value' | 'onChange' | 'multiple'> & {
    /** Types acceptés, au format de l'attribut HTML `accept` (ex. « image/png,application/pdf »). */
    accept: string
    /** Reçoit le fichier choisi, ou null si la sélection est vidée. */
    onFileSelect: (file: File | null) => void
  }

/**
 * Sélection d'un fichier. `accept` ne fait que filtrer la boîte de dialogue :
 * le type et la taille doivent toujours être vérifiés par l'API.
 */
export function FileField({ label, hint, error, fullWidth, id, onFileSelect, ...input }: FileFieldProps) {
  return (
    <Field id={id} label={label} hint={hint} error={error} fullWidth={fullWidth}>
      {(control) => (
        <input type="file" onChange={(e) => onFileSelect(e.target.files?.[0] ?? null)} {...input} {...control} />
      )}
    </Field>
  )
}
