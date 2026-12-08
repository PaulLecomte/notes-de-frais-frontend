import { useEffect, useState } from 'react'
import { mockApi, type ApiError, type Category, type StatsDto } from '../mocks/api'

const LABELS: Record<Category, string> = { MEAL: 'Repas', HOTEL: 'Hôtel', TRANSPORT: 'Transport', OTHER: 'Autre' }
const euros = (n: number) => n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })

export default function StatsPage() {
  const [year, setYear] = useState(new Date().getFullYear())
  const [stats, setStats] = useState<StatsDto | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setStats(null)
    mockApi
      .stats(year)
      .then(setStats)
      .catch((e: ApiError) => setError(e.message))
  }, [year])

  const max = stats ? Math.max(1, ...Object.values(stats.byCategory), ...Object.values(stats.byMonth)) : 1

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Statistiques {year}</h1>
          <p>Montants déclarés, hors dépenses refusées.</p>
        </div>
        <div className="row">
          <button className="btn btn--small" onClick={() => setYear(year - 1)}>
            ← {year - 1}
          </button>
          <button className="btn btn--small" onClick={() => setYear(year + 1)}>
            {year + 1} →
          </button>
        </div>
      </div>
      {error && <div className="alert alert--error">{error}</div>}
      {!stats ? (
        <div className="loading">Chargement…</div>
      ) : stats.total === 0 ? (
        <div className="empty">Aucune dépense en {year}.</div>
      ) : (
        <>
          <div className="kpis">
            <div className="kpi">
              <div className="kpi__value">{euros(stats.total)}</div>
              <div className="kpi__label">Total de l'année</div>
            </div>
          </div>
          <div className="grid grid--2">
            <div className="card stack stack--small">
              <h2>Par catégorie</h2>
              {(Object.keys(LABELS) as Category[]).map((c) => (
                <div key={c} className="stats-row">
                  <span>{LABELS[c]}</span>
                  <progress className="progress" value={stats.byCategory[c]} max={max} />
                  <span className="num">{euros(stats.byCategory[c])}</span>
                </div>
              ))}
            </div>
            <div className="card stack stack--small">
              <h2>Par mois</h2>
              {Object.entries(stats.byMonth).map(([m, v]) => (
                <div key={m} className="stats-row">
                  <span>{new Date(`${m}-15T12:00:00`).toLocaleDateString('fr-FR', { month: 'long' })}</span>
                  <progress className="progress" value={v} max={max} />
                  <span className="num">{euros(v)}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
