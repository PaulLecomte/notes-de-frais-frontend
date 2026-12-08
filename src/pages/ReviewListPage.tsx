import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { ClaimStatusFilter, TEAM_CLAIM_STATUS_LABELS, type ClaimStatusFilterValue } from '@/features/expenses'
import { api, toApiError, type ClaimSummaryDto } from '@/api'
import { Alert, DataTable, EmptyState, formatAmount, Loader, PageHeader, type DataTableColumn } from '@/ui'

const COLUMNS: ReadonlyArray<DataTableColumn<ClaimSummaryDto>> = [
  { id: 'employee', header: 'Salarié', cell: (claim) => <Link to={`/claims/${claim.id}`}>{claim.userName}</Link> },
  { id: 'month', header: 'Mois', cell: (claim) => claim.month },
  { id: 'items', header: 'Dépenses', numeric: true, cell: (claim) => claim.itemCount },
  { id: 'total', header: 'Total', numeric: true, cell: (claim) => formatAmount(claim.total) },
  { id: 'status', header: 'Statut', cell: (claim) => TEAM_CLAIM_STATUS_LABELS[claim.status] },
]

export default function ReviewListPage() {
  const [status, setStatus] = useState<ClaimStatusFilterValue>('SUBMITTED')
  const [claims, setClaims] = useState<ClaimSummaryDto[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setClaims(null)
    api.expenses
      .teamClaims(status || undefined)
      .then(setClaims)
      .catch((e: unknown) => setError(toApiError(e).message))
  }, [status])

  return (
    <>
      <PageHeader
        title="Notes de mon équipe"
        description="Ouvrez une note soumise pour accepter ou refuser chaque dépense."
        actions={<ClaimStatusFilter value={status} onChange={setStatus} />}
      />
      {error && <Alert tone="error">{error}</Alert>}
      {!claims ? (
        <Loader />
      ) : claims.length === 0 ? (
        <EmptyState>Aucune note dans cette catégorie.</EmptyState>
      ) : (
        <DataTable
          caption="Notes de frais de l'équipe"
          columns={COLUMNS}
          rows={claims}
          getRowKey={(claim) => claim.id}
          framed
        />
      )}
    </>
  )
}
