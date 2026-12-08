import clsx from 'clsx'
import type { ComponentPropsWithRef } from 'react'
import { Button } from '../Button'
import styles from './Pagination.module.scss'

export interface PaginationProps extends Omit<ComponentPropsWithRef<'nav'>, 'children'> {
  /** Page affichée, à partir de 0 (comme l'API). */
  page: number
  totalPages: number
  onPageChange: (page: number) => void
  /** Nom de la navigation pour les lecteurs d'écran. */
  label?: string
}

/** Passage d'une page à l'autre d'une liste paginée. Rien n'est affiché s'il n'y a qu'une page. */
export function Pagination({
  page,
  totalPages,
  onPageChange,
  label = 'Pagination',
  className,
  ...nav
}: PaginationProps) {
  if (totalPages <= 1) return null
  return (
    <nav aria-label={label} className={clsx(styles.pagination, className)} {...nav}>
      <Button size="sm" disabled={page <= 0} onClick={() => onPageChange(page - 1)}>
        <span aria-hidden="true">← </span>Précédente
      </Button>
      <span className={styles.status} aria-live="polite">
        Page {page + 1} sur {totalPages}
      </span>
      <Button size="sm" disabled={page >= totalPages - 1} onClick={() => onPageChange(page + 1)}>
        Suivante<span aria-hidden="true"> →</span>
      </Button>
    </nav>
  )
}
