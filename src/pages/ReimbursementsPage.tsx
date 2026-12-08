import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { mockApi, type ApiError, type ClaimSummaryDto } from '../mocks/api'

const euros = (n: number) => n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })

export default function ReimbursementsPage() {
  const [claims, setClaims] = useState<ClaimSummaryDto[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    mockApi
      .toReimburse()
      .then(setClaims)
      .catch((e: ApiError) => setError(e.message))
  }, [reload])

  async function reimburse(c: ClaimSummaryDto) {
    try {
      await mockApi.reimburse(c.id)
      setReload((n) => n + 1)
    } catch (e) {
      setError((e as ApiError).message)
    }
  }

  const due = claims?.filter((c) => c.status === 'VALIDATED') ?? []
  const done = claims?.filter((c) => c.status === 'REIMBURSED') ?? []

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Remboursements</h1>
          <p>Notes validées par les managers : seules les lignes acceptées sont remboursées.</p>
        </div>
      </div>
      {error && <div className="alert alert--error">{error}</div>}
      {!claims ? (
        <div className="loading">Chargement…</div>
      ) : (
        <>
          <h2>À rembourser ({due.length})</h2>
          {due.length === 0 ? (
            <div className="empty">Rien à rembourser.</div>
          ) : (
            <table className="table card">
              <tbody>
                {due.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <Link to={`/claims/${c.id}`}>{c.userName}</Link>
                    </td>
                    <td>{c.month}</td>
                    <td className="num strong">{euros(c.reimbursable)}</td>
                    <td>
                      <button className="btn btn--primary btn--small" onClick={() => reimburse(c)}>
                        Marquer remboursée
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <div className="section">
            <h2>Déjà remboursées</h2>
            {done.length === 0 ? (
              <div className="empty">Aucune.</div>
            ) : (
              <table className="table card">
                <tbody>
                  {done.map((c) => (
                    <tr key={c.id}>
                      <td>{c.userName}</td>
                      <td>{c.month}</td>
                      <td className="num">{euros(c.reimbursable)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  )
}
