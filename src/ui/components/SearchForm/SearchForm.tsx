import clsx from 'clsx'
import type { ComponentPropsWithRef, FormEvent } from 'react'
import { Button } from '../Button'
import { VisuallyHidden } from '../VisuallyHidden'
import styles from './SearchForm.module.scss'

export interface SearchFormProps extends Omit<ComponentPropsWithRef<'form'>, 'onSubmit' | 'role' | 'children'> {
  /** Ce que l'on cherche : nom du champ et de la zone de recherche (masqué à l'écran, lu par les lecteurs d'écran). */
  label: string
  /** Lancé à la validation (bouton ou Entrée), avec le texte saisi sans espaces autour ; '' pour tout afficher. */
  onSearch: (term: string) => void
  defaultValue?: string
  placeholder?: string
  submitLabel?: string
}

/**
 * Zone de recherche : un champ et son bouton sur une ligne (repère `search` pour les lecteurs d'écran).
 * La recherche part à la validation, pas à chaque frappe : une requête par recherche, sans clignotement de la liste.
 */
export function SearchForm({
  label,
  onSearch,
  defaultValue,
  placeholder,
  submitLabel = 'Rechercher',
  className,
  ...form
}: SearchFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSearch(String(new FormData(event.currentTarget).get('q') ?? '').trim())
  }

  return (
    <form role="search" aria-label={label} className={clsx(styles.form, className)} onSubmit={handleSubmit} {...form}>
      <label className={styles.field}>
        <VisuallyHidden>{label}</VisuallyHidden>
        <input type="search" name="q" className={styles.input} defaultValue={defaultValue} placeholder={placeholder} />
      </label>
      <Button type="submit">{submitLabel}</Button>
    </form>
  )
}
