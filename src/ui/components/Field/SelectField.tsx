import type { ComponentPropsWithRef } from 'react'
import { Field, type FieldOwnProps } from './Field'

export interface SelectOption<V extends string = string> {
  value: V
  label: string
}

export type SelectFieldProps<V extends string = string> = FieldOwnProps &
  Omit<ComponentPropsWithRef<'select'>, 'className' | 'children' | 'value' | 'onChange' | 'multiple'> & {
    options: ReadonlyArray<SelectOption<V>>
    value: V
    /** Reçoit directement la valeur choisie, typée comme les options. */
    onValueChange: (value: V) => void
  }

/** Liste déroulante à choix unique. Les valeurs sont typées : `SelectField<Category>` refuse une autre chaîne. */
export function SelectField<V extends string = string>({
  label,
  hint,
  error,
  fullWidth,
  id,
  options,
  value,
  onValueChange,
  ...select
}: SelectFieldProps<V>) {
  return (
    <Field id={id} label={label} hint={hint} error={error} fullWidth={fullWidth}>
      {(control) => (
        <select value={value} onChange={(e) => onValueChange(e.target.value as V)} {...select} {...control}>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  )
}
