import clsx from 'clsx'
import { useId, type ReactNode } from 'react'
import styles from './Field.module.scss'

/** Props communes à tous les champs de formulaire (TextField, SelectField…). */
export interface FieldOwnProps {
  /** Libellé visible, relié au contrôle (clic sur le libellé = focus du champ). */
  label: ReactNode
  /** Aide sous le champ, annoncée avec lui (aria-describedby). */
  hint?: ReactNode
  /** Message d'erreur : marque le champ invalide (aria-invalid) et l'annonce. */
  error?: ReactNode
  /** Dans une FormGrid, occupe toute la largeur. */
  fullWidth?: boolean
}

/** Attributs que Field transmet au contrôle pour le relier à son libellé, son aide et son erreur. */
export interface FieldControlProps {
  id: string
  className: string
  'aria-describedby'?: string
  'aria-invalid'?: true
}

export interface FieldProps extends FieldOwnProps {
  /** Identifiant du contrôle ; généré si absent. */
  id?: string
  children: (control: FieldControlProps) => ReactNode
}

/**
 * Structure commune d'un champ : libellé, contrôle, aide, erreur.
 * Les champs prêts à l'emploi (TextField, SelectField, TextareaField, FileField) s'appuient dessus ;
 * l'utiliser directement uniquement pour un contrôle sur mesure.
 */
export function Field({ id: idProp, label, hint, error, fullWidth = false, children }: FieldProps) {
  const generatedId = useId()
  const id = idProp ?? generatedId
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined

  return (
    <div className={clsx(styles.field, fullWidth && styles.full)}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      {children({
        id,
        className: styles.control,
        'aria-describedby': clsx(hintId, errorId) || undefined,
        'aria-invalid': error ? true : undefined,
      })}
      {hint && (
        <span id={hintId} className={styles.hint}>
          {hint}
        </span>
      )}
      {error && (
        <span id={errorId} className={styles.error}>
          {error}
        </span>
      )}
    </div>
  )
}
