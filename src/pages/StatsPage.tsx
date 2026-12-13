import { useState } from 'react'
import { CATEGORIES, CATEGORY_LABELS, formatMonthName } from '@/features/expenses'
import { api, useApiData } from '@/api'
import {
  Alert,
  Button,
  Card,
  EmptyState,
  formatAmount,
  Grid,
  Inline,
  Kpi,
  KpiList,
  Loader,
  MeterRow,
  PageHeader,
  Stack,
} from '@/ui'

export default function StatsPage() {
  const [year, setYear] = useState(new Date().getFullYear())
  const { data: stats, error } = useApiData(`stats:${year}`, () => api.expenses.stats(year))

  // Une seule échelle pour les deux graphiques : les barres restent comparables entre elles
  const max = stats ? Math.max(1, ...Object.values(stats.byCategory), ...Object.values(stats.byMonth)) : 1

  return (
    <>
      <PageHeader
        title={`Statistiques ${year}`}
        description="Montants déclarés, hors dépenses refusées."
        actions={
          <Inline>
            <Button size="sm" onClick={() => setYear(year - 1)}>
              ← {year - 1}
            </Button>
            <Button size="sm" onClick={() => setYear(year + 1)}>
              {year + 1} →
            </Button>
          </Inline>
        }
      />
      {error && <Alert tone="error">{error.message}</Alert>}
      {!stats ? (
        !error && <Loader />
      ) : stats.total === 0 ? (
        <EmptyState>Aucune dépense en {year}.</EmptyState>
      ) : (
        <>
          <KpiList>
            <Kpi value={formatAmount(stats.total)} label="Total de l'année" />
          </KpiList>
          <Grid columns={2}>
            <Card>
              <Stack gap="sm">
                <h2>Par catégorie</h2>
                {CATEGORIES.map((category) => (
                  <MeterRow
                    key={category}
                    label={CATEGORY_LABELS[category]}
                    value={stats.byCategory[category]}
                    max={max}
                    displayValue={formatAmount(stats.byCategory[category])}
                  />
                ))}
              </Stack>
            </Card>
            <Card>
              <Stack gap="sm">
                <h2>Par mois</h2>
                {Object.entries(stats.byMonth).map(([month, amount]) => (
                  <MeterRow
                    key={month}
                    label={formatMonthName(month)}
                    value={amount}
                    max={max}
                    displayValue={formatAmount(amount)}
                  />
                ))}
              </Stack>
            </Card>
          </Grid>
        </>
      )}
    </>
  )
}
