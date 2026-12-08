import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { mockApi, type ApiError, type ClaimStatus, type ClaimSummaryDto } from '../mocks/api'

const euros = (n: number) => n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })
const LABELS: Record<ClaimStatus, string> = {
  DRAFT: 'Brouillon',
  SUBMITTED: 'À valider',
  VALIDATED: 'Validée',
  REJECTED: 'Refusée',
  REIMBURSED: 'Remboursée',
}

export default function ReviewListPage() {
  const [status, setStatus] = useState<ClaimStatus | ''>('SUBMITTED')
  const [claims, setClaims] = useState<ClaimSummaryDto[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setClaims(null)
    mockApi
      .teamClaims(status || undefined)
      .then(setClaims)
      .catch((e: ApiError) => setError(e.message))
  }, [status])

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Notes de mon équipe</h1>
          <p>Ouvrez une note soumise pour accepter ou refuser chaque dépense.</p>
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value as ClaimStatus | '')}>
          <option value="SUBMITTED">À valider</option>
          <option value="">Toutes</option>
          <option value="VALIDATED">Validées</option>
          <option value="REJECTED">Refusées</option>
          <option value="REIMBURSED">Remboursées</option>
        </select>
      </div>
      {error && <div className="alert alert--error">{error}</div>}
      {!claims ? (
        <div className="loading">Chargement…</div>
      ) : claims.length === 0 ? (
        <div className="empty">Aucune note dans cette catégorie.</div>
      ) : (
        <table className="table card">
          <thead>
            <tr>
              <th>Salarié</th>
              <th>Mois</th>
              <th className="num">Dépenses</th>
              <th className="num">Total</th>
              <th>Statut</th>
            </tr>
          </thead>
          <tbody>
            {claims.map((c) => (
              <tr key={c.id}>
                <td>
                  <Link to={`/claims/${c.id}`}>{c.userName}</Link>
                </td>
                <td>{c.month}</td>
                <td className="num">{c.itemCount}</td>
                <td className="num">{euros(c.total)}</td>
                <td>{LABELS[c.status]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
