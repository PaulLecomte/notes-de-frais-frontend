import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api, toApiError, type ClaimSummaryDto } from '@/api'
import {
  Alert,
  Button,
  DataTable,
  EmptyState,
  formatAmount,
  Loader,
  PageHeader,
  Section,
  type DataTableColumn,
} from '@/ui'

const DONE_COLUMNS: ReadonlyArray<DataTableColumn<ClaimSummaryDto>> = [
  { id: 'employee', header: 'Salarié', cell: (claim) => claim.userName },
  { id: 'month', header: 'Mois', cell: (claim) => claim.month },
  { id: 'amount', header: 'Montant remboursé', numeric: true, cell: (claim) => formatAmount(claim.reimbursable) },
]

export default function ReimbursementsPage() {
  const [claims, setClaims] = useState<ClaimSummaryDto[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    api.expenses
      .toReimburse()
      .then(setClaims)
      .catch((e: unknown) => setError(toApiError(e).message))
  }, [reload])

  async function reimburse(claim: ClaimSummaryDto) {
    try {
      await api.expenses.reimburse(claim.id)
      setReload((n) => n + 1)
    } catch (e) {
      setError(toApiError(e).message)
    }
  }

  const dueColumns: ReadonlyArray<DataTableColumn<ClaimSummaryDto>> = [
    { id: 'employee', header: 'Salarié', cell: (claim) => <Link to={`/claims/${claim.id}`}>{claim.userName}</Link> },
    { id: 'month', header: 'Mois', cell: (claim) => claim.month },
    {
      id: 'amount',
      header: 'Montant remboursable',
      numeric: true,
      strong: true,
      cell: (claim) => formatAmount(claim.reimbursable),
    },
    {
      id: 'action',
      header: 'Action',
      cell: (claim) => (
        <Button variant="primary" size="sm" onClick={() => reimburse(claim)}>
          Marquer remboursée
        </Button>
      ),
    },
  ]

  const due = claims?.filter((c) => c.status === 'VALIDATED') ?? []
  const done = claims?.filter((c) => c.status === 'REIMBURSED') ?? []

  return (
    <>
      <PageHeader
        title="Remboursements"
        description="Notes validées par les managers : seules les lignes acceptées sont remboursées."
      />
      {error && <Alert tone="error">{error}</Alert>}
      {!claims ? (
        <Loader />
      ) : (
        <>
          <h2>À rembourser ({due.length})</h2>
          {due.length === 0 ? (
            <EmptyState>Rien à rembourser.</EmptyState>
          ) : (
            <DataTable
              caption="Notes à rembourser"
              columns={dueColumns}
              rows={due}
              getRowKey={(claim) => claim.id}
              framed
              hideHeader
            />
          )}
          <Section title="Déjà remboursées">
            {done.length === 0 ? (
              <EmptyState>Aucune.</EmptyState>
            ) : (
              <DataTable
                caption="Notes déjà remboursées"
                columns={DONE_COLUMNS}
                rows={done}
                getRowKey={(claim) => claim.id}
                framed
                hideHeader
              />
            )}
          </Section>
        </>
      )}
    </>
  )
}
