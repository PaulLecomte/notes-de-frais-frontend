import type { Meta, StoryObj } from '@storybook/react-vite'
import { Link } from 'react-router'
import { expect, within } from 'storybook/test'
import { formatAmount } from '../Amount'
import { Badge } from '../Badge'
import { Button } from '../Button'
import { DataTable, type DataTableColumn } from './DataTable'

interface ClaimRow {
  id: string
  employee: string
  month: string
  items: number
  total: number
  status: string
}

const rows: ClaimRow[] = [
  { id: 'c-3', employee: 'Bob Durand', month: '2026-11', items: 2, total: 39.5, status: 'À valider' },
  { id: 'c-1', employee: 'Alice Martin', month: '2026-12', items: 3, total: 90.9, status: 'À valider' },
]

const columns: DataTableColumn<ClaimRow>[] = [
  { id: 'employee', header: 'Salarié', cell: (row) => <Link to={`/claims/${row.id}`}>{row.employee}</Link> },
  { id: 'month', header: 'Mois', cell: (row) => row.month },
  { id: 'items', header: 'Dépenses', numeric: true, cell: (row) => row.items },
  { id: 'total', header: 'Total', numeric: true, cell: (row) => formatAmount(row.total) },
  { id: 'status', header: 'Statut', cell: (row) => row.status },
]

// DataTable est générique : on fixe le type des lignes pour la documentation
const ClaimTable = DataTable<ClaimRow>

const meta = {
  title: 'Composants/Données/DataTable',
  component: ClaimTable,
  args: { columns, rows, getRowKey: (row) => row.id, caption: 'Notes de mon équipe', framed: true },
  argTypes: { density: { control: 'inline-radio', options: ['comfortable', 'compact'] } },
} satisfies Meta<typeof ClaimTable>

export default meta
type Story = StoryObj<typeof meta>

/** Tableau accessible : légende (masquée) et en-têtes de colonne associés aux cellules. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const table = within(canvasElement).getByRole('table', { name: 'Notes de mon équipe' })
    await expect(within(table).getAllByRole('columnheader')).toHaveLength(5)
    await expect(within(table).getAllByRole('row')).toHaveLength(3)
  },
}

export const Compact: Story = { args: { density: 'compact', framed: false } }

/**
 * En-tête masqué à l'écran mais conservé pour les lecteurs d'écran :
 * une ligne de liste se comprend sans titres de colonnes.
 */
export const HiddenHeader: Story = {
  name: 'En-tête masqué',
  args: {
    caption: 'Notes à rembourser',
    hideHeader: true,
    columns: [
      columns[0],
      columns[1],
      { id: 'amount', header: 'Montant', numeric: true, strong: true, cell: (row) => formatAmount(row.total) },
      {
        id: 'action',
        header: 'Action',
        cell: () => (
          <Button variant="primary" size="sm">
            Marquer remboursée
          </Button>
        ),
      },
    ],
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('columnheader', { name: 'Montant' })).toBeInTheDocument()
  },
}

export const WithBadges: Story = {
  name: 'Avec badges',
  args: {
    columns: columns.map((column) =>
      column.id === 'status' ? { ...column, cell: (row: ClaimRow) => <Badge tone="info">{row.status}</Badge> } : column,
    ),
  },
}
