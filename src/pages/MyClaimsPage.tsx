import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { ClaimSummaryList, ExpenseForm } from '@/features/expenses'
import { api, toApiError, type ClaimSummaryDto } from '@/api'
import { Alert, Card, EmptyState, Grid, Loader, PageHeader, Section } from '@/ui'

export default function MyClaimsPage() {
  const navigate = useNavigate()
  const [claims, setClaims] = useState<ClaimSummaryDto[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api.expenses
      .myClaims()
      .then(setClaims)
      .catch((e: unknown) => setError(toApiError(e).message))
  }, [])

  return (
    <>
      <PageHeader
        title="Mes notes de frais"
        description="Une note par mois. Ajoutez vos dépenses puis soumettez la note à votre manager."
      />

      <Grid columns={2}>
        <ExpenseForm
          onSubmit={async (item, receipt) => {
            const claim = await api.expenses.addItem(item, receipt)
            navigate(`/claims/${claim.id}`)
          }}
        />

        <Card>
          <h2>Mes notes</h2>
          {error && <Alert tone="error">{error}</Alert>}
          {!claims ? (
            <Loader />
          ) : claims.length === 0 ? (
            <EmptyState>Aucune note pour l'instant.</EmptyState>
          ) : (
            <Section>
              <ClaimSummaryList claims={claims} />
            </Section>
          )}
        </Card>
      </Grid>
    </>
  )
}
