import clsx from 'clsx'
import type { ReactNode } from 'react'
import styles from './DataTable.module.scss'

export interface DataTableColumn<T> {
  /** Identifiant stable de la colonne (clé React). */
  id: string
  /** En-tête ; une chaîne vide pour une colonne d'actions sans titre. */
  header: ReactNode
  /** Contenu de la cellule pour une ligne. */
  cell: (row: T) => ReactNode
  /** Chiffres à chasse fixe, sans retour à la ligne (montants, quantités). */
  numeric?: boolean
  /** Cellule mise en avant (semi-gras). */
  strong?: boolean
}

export interface DataTableProps<T> {
  columns: ReadonlyArray<DataTableColumn<T>>
  rows: ReadonlyArray<T>
  /** Clé React unique et stable d'une ligne (identifiant métier, pas l'index). */
  getRowKey: (row: T) => string
  /** Titre du tableau pour les lecteurs d'écran (élément <caption>, masqué à l'écran). */
  caption: string
  /** `compact` réduit la taille du texte et l'espacement des cellules. */
  density?: 'comfortable' | 'compact'
  /** Pose le tableau sur une surface « carte ». */
  framed?: boolean
  /**
   * Masque la ligne d'en-tête à l'écran (elle reste lue par les lecteurs d'écran).
   * À réserver aux listes dont les colonnes se comprennent sans titre.
   */
  hideHeader?: boolean
}

/**
 * Tableau de données typé : on décrit les colonnes, le composant produit un tableau accessible
 * (légende, en-têtes de colonne `scope="col"`).
 * Les états vides et de chargement sont gérés par l'appelant (EmptyState, Loader).
 */
export function DataTable<T>({
  columns,
  rows,
  getRowKey,
  caption,
  density = 'comfortable',
  framed = false,
  hideHeader = false,
}: DataTableProps<T>) {
  return (
    <table className={clsx(styles.table, density === 'compact' && styles.compact, framed && styles.framed)}>
      <caption className={styles.caption}>{caption}</caption>
      <thead className={clsx(hideHeader && styles.headHidden)}>
        <tr>
          {columns.map((column) => (
            <th key={column.id} scope="col" className={clsx(column.numeric && styles.numeric)}>
              {column.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={getRowKey(row)}>
            {columns.map((column) => (
              <td
                key={column.id}
                className={clsx(column.numeric && styles.numeric, column.strong && styles.strong) || undefined}
              >
                {column.cell(row)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
