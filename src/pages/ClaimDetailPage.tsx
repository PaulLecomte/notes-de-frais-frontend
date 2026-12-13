import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { useUser } from '@/features/auth'
import {
  CLAIM_STATUS_LABELS,
  ClaimTotals,
  describeApiError,
  ExpenseDecisionField,
  ExpenseItemCard,
  ExpenseItemDetails,
  ExpenseItemEditor,
  formatMonth,
  ReceiptViewer,
  type ExpenseDecision,
} from '@/features/expenses'
import { api, toApiError, type ClaimDto, type ItemDto } from '@/api'
import { Alert, BackLink, Button, ConfirmDialog, EmptyState, Loader, PageHeader, Stack } from '@/ui'

export default function ClaimDetailPage() {
  const { id = '' } = useParams()
  const user = useUser()
  const [claim, setClaim] = useState<ClaimDto | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [editing, setEditing] = useState<string | null>(null)
  const [decisions, setDecisions] = useState<Record<string, ExpenseDecision>>({})
  const [zoom, setZoom] = useState<ItemDto | null>(null)
  // Dépense dont la suppression attend confirmation (action irréversible)
  const [deleting, setDeleting] = useState<ItemDto | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  useEffect(() => {
    api.expenses
      .getClaim(id)
      .then(setClaim)
      .catch((e: unknown) => setError(toApiError(e).message))
  }, [id])

  async function run(action: () => Promise<ClaimDto>) {
    setError(null)
    try {
      setClaim(await action())
      setEditing(null)
    } catch (e) {
      setError(describeApiError(toApiError(e)))
    }
  }

  async function confirmDelete() {
    if (!deleting) return
    setDeleteBusy(true)
    setDeleteError(null)
    try {
      setClaim(await api.expenses.deleteItem(deleting.id))
      setDeleting(null)
    } catch (e) {
      setDeleteError(describeApiError(toApiError(e)))
    } finally {
      setDeleteBusy(false)
    }
  }

  if (!claim) return error ? <Alert tone="error">{error}</Alert> : <Loader />

  const reviewing = claim.status === 'SUBMITTED' && claim.userId !== user.id
  const reviewed = claim.status === 'VALIDATED' || claim.status === 'REIMBURSED' || claim.status === 'REJECTED'
  const allDecided = claim.items.every((item) => decisions[item.id] !== undefined)

  function saveReview(claim: ClaimDto) {
    return api.expenses.review(
      claim.id,
      claim.items.map((item) => ({
        itemId: item.id,
        accepted: decisions[item.id].accepted,
        reason: decisions[item.id].reason,
      })),
    )
  }

  return (
    <>
      <BackLink to={reviewing ? '/review' : '/'} />
      <PageHeader
        title={`Note de ${formatMonth(claim.month)}`}
        description={
          <>
            {claim.userName} · {CLAIM_STATUS_LABELS[claim.status]}
            {claim.reviewedByName ? ` · revue par ${claim.reviewedByName}` : ''}
          </>
        }
        actions={
          claim.editable && (
            <Button
              variant="primary"
              disabled={claim.items.length === 0}
              onClick={() => run(() => api.expenses.submit(claim.id))}
            >
              Soumettre au manager
            </Button>
          )
        }
      />
      {error && <Alert tone="error">{error}</Alert>}

      {claim.items.length === 0 ? (
        <EmptyState>
          Aucune dépense dans cette note. <Link to="/">Ajouter une dépense</Link>
        </EmptyState>
      ) : (
        <Stack as="ul">
          {claim.items.map((item) => (
            <ExpenseItemCard
              key={item.id}
              item={item}
              onOpenReceipt={() => setZoom(item)}
              footer={
                editing === item.id ? undefined : claim.editable ? (
                  <>
                    <Button size="sm" onClick={() => setEditing(item.id)}>
                      Modifier
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setDeleteError(null)
                        setDeleting(item)
                      }}
                    >
                      Supprimer
                    </Button>
                  </>
                ) : reviewing ? (
                  <ExpenseDecisionField
                    subject={item.description}
                    value={decisions[item.id]}
                    onChange={(decision) => setDecisions({ ...decisions, [item.id]: decision })}
                  />
                ) : undefined
              }
            >
              {editing === item.id ? (
                <ExpenseItemEditor
                  item={item}
                  onSave={(draft, receipt) => run(() => api.expenses.updateItem(item.id, draft, receipt))}
                  onCancel={() => setEditing(null)}
                />
              ) : (
                <ExpenseItemDetails item={item} />
              )}
            </ExpenseItemCard>
          ))}
        </Stack>
      )}

      <ClaimTotals
        total={claim.total}
        reimbursable={reviewed ? claim.reimbursable : undefined}
        action={
          reviewing && (
            <Button variant="primary" disabled={!allDecided} onClick={() => run(() => saveReview(claim))}>
              Enregistrer la revue
            </Button>
          )
        }
      />

      <ReceiptViewer item={zoom} onClose={() => setZoom(null)} />

      <ConfirmDialog
        open={deleting !== null}
        title={`Supprimer « ${deleting?.description ?? ''} » ?`}
        confirmLabel="Supprimer"
        busy={deleteBusy}
        error={deleteError}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      >
        <p>La dépense et son justificatif seront retirés de la note. Cette action est irréversible.</p>
      </ConfirmDialog>
    </>
  )
}
