import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { useUser } from '@/features/auth'
import {
  CAPS,
  mockApi,
  type ApiError,
  type Category,
  type ClaimDto,
  type ClaimStatus,
  type ItemDto,
  type ItemRequest,
} from '../mocks/api'

const CATEGORY_LABELS: Record<Category, string> = {
  MEAL: 'Repas',
  HOTEL: 'Hôtel',
  TRANSPORT: 'Transport',
  OTHER: 'Autre',
}
const STATUS_LABELS: Record<ClaimStatus, string> = {
  DRAFT: 'Brouillon',
  SUBMITTED: 'Soumise',
  VALIDATED: 'Validée',
  REJECTED: 'Refusée',
  REIMBURSED: 'Remboursée',
}
const euros = (n: number) => n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })

export default function ClaimDetailPage() {
  const { id = '' } = useParams()
  const user = useUser()
  const [claim, setClaim] = useState<ClaimDto | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [editing, setEditing] = useState<string | null>(null)
  const [draft, setDraft] = useState<ItemRequest | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [decisions, setDecisions] = useState<Record<string, { accepted: boolean; reason: string }>>({})
  const [zoom, setZoom] = useState<ItemDto | null>(null)

  useEffect(() => {
    mockApi
      .getClaim(id)
      .then(setClaim)
      .catch((e: ApiError) => setError(e.message))
  }, [id])

  async function run(action: () => Promise<ClaimDto>) {
    setError(null)
    try {
      const c = await action()
      setClaim(c)
      setEditing(null)
    } catch (e) {
      const err = e as ApiError
      setError(err.fields ? Object.values(err.fields).join(' · ') : err.message)
    }
  }

  if (!claim)
    return error ? <div className="alert alert--error">{error}</div> : <div className="loading">Chargement…</div>

  const reviewing = claim.status === 'SUBMITTED' && claim.userId !== user.id
  const month = new Date(`${claim.month}-15T12:00:00`).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })

  return (
    <div>
      <Link to={reviewing ? '/review' : '/'} className="back-link">
        ← Retour
      </Link>
      <div className="page-header">
        <div>
          <h1>Note de {month}</h1>
          <p>
            {claim.userName} · {STATUS_LABELS[claim.status]}
            {claim.reviewedByName ? ` · revue par ${claim.reviewedByName}` : ''}
          </p>
        </div>
        {claim.editable && (
          <button
            className="btn btn--primary"
            disabled={claim.items.length === 0}
            onClick={() => run(() => mockApi.submit(claim.id))}
          >
            Soumettre au manager
          </button>
        )}
      </div>
      {error && <div className="alert alert--error">{error}</div>}

      {claim.items.length === 0 ? (
        <div className="empty">
          Aucune dépense dans cette note. <Link to="/">Ajouter une dépense</Link>
        </div>
      ) : (
        <div className="stack">
          {claim.items.map((i) => (
            <div key={i.id} className={`card expense-item${i.accepted === false ? ' expense-item--refused' : ''}`}>
              <button
                type="button"
                className="expense-item__thumb"
                onClick={() => setZoom(i)}
                aria-label={`Voir le justificatif ${i.receiptName}`}
              >
                {i.receiptType.startsWith('image/') ? <img src={i.receiptUrl} alt="" /> : <span>PDF</span>}
              </button>
              {editing === i.id && draft ? (
                <div className="stack expense-item__body">
                  <div className="row">
                    <input
                      type="date"
                      value={draft.date}
                      onChange={(e) => setDraft({ ...draft, date: e.target.value })}
                    />
                    <select
                      value={draft.category}
                      onChange={(e) => setDraft({ ...draft, category: e.target.value as Category })}
                    >
                      {(Object.keys(CATEGORY_LABELS) as Category[]).map((c) => (
                        <option key={c} value={c}>
                          {CATEGORY_LABELS[c]}
                        </option>
                      ))}
                    </select>
                    <input
                      className="expense-amount"
                      type="number"
                      step={0.01}
                      value={draft.amount}
                      onChange={(e) => setDraft({ ...draft, amount: Number(e.target.value) })}
                    />
                  </div>
                  <input
                    value={draft.description}
                    onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                  />
                  {CAPS[draft.category] !== null && draft.amount > (CAPS[draft.category] as number) && (
                    <input
                      placeholder="Justification du dépassement"
                      value={draft.justification ?? ''}
                      onChange={(e) => setDraft({ ...draft, justification: e.target.value })}
                    />
                  )}
                  <label className="field">
                    <span>Remplacer le justificatif (facultatif)</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,application/pdf"
                      onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                    />
                  </label>
                  <div className="row">
                    <button
                      className="btn btn--primary btn--small"
                      onClick={() => run(() => mockApi.updateItem(i.id, draft, file))}
                    >
                      Enregistrer
                    </button>
                    <button className="btn btn--ghost btn--small" onClick={() => setEditing(null)}>
                      Annuler
                    </button>
                  </div>
                </div>
              ) : (
                <div className="expense-item__body">
                  <div className="row row--between">
                    <div>
                      <div className="card__title">{i.description}</div>
                      <div className="card__meta">
                        {new Date(`${i.date}T12:00:00`).toLocaleDateString('fr-FR')} · {CATEGORY_LABELS[i.category]}
                        {i.overCap && <span className="badge badge--warning">au-delà du plafond</span>}
                      </div>
                      {i.justification && <div className="small muted">Justification : {i.justification}</div>}
                      {i.accepted === false && <div className="small danger-text">Refusée : {i.rejectReason}</div>}
                      {i.accepted === true && <div className="small success-text">Acceptée</div>}
                    </div>
                    <strong className="num">{euros(i.amount)}</strong>
                  </div>
                  {claim.editable && (
                    <div className="row section">
                      <button
                        className="btn btn--small"
                        onClick={() => {
                          setEditing(i.id)
                          setFile(null)
                          setDraft({
                            date: i.date,
                            category: i.category,
                            amount: i.amount,
                            description: i.description,
                            justification: i.justification ?? '',
                          })
                        }}
                      >
                        Modifier
                      </button>
                      <button className="btn btn--ghost btn--small" onClick={() => run(() => mockApi.deleteItem(i.id))}>
                        Supprimer
                      </button>
                    </div>
                  )}
                  {reviewing && (
                    <div className="row section">
                      <label className="field field--inline">
                        <input
                          type="radio"
                          name={`d-${i.id}`}
                          checked={decisions[i.id]?.accepted === true}
                          onChange={() => setDecisions({ ...decisions, [i.id]: { accepted: true, reason: '' } })}
                        />{' '}
                        Accepter
                      </label>
                      <label className="field field--inline">
                        <input
                          type="radio"
                          name={`d-${i.id}`}
                          checked={decisions[i.id]?.accepted === false}
                          onChange={() =>
                            setDecisions({
                              ...decisions,
                              [i.id]: { accepted: false, reason: decisions[i.id]?.reason ?? '' },
                            })
                          }
                        />{' '}
                        Refuser
                      </label>
                      {decisions[i.id]?.accepted === false && (
                        <input
                          placeholder="Motif du refus"
                          value={decisions[i.id].reason}
                          onChange={(e) =>
                            setDecisions({ ...decisions, [i.id]: { accepted: false, reason: e.target.value } })
                          }
                        />
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="card section row row--between">
        <span>
          Total déclaré : <strong>{euros(claim.total)}</strong>
        </span>
        {(claim.status === 'VALIDATED' || claim.status === 'REIMBURSED' || claim.status === 'REJECTED') && (
          <span>
            Remboursable : <strong>{euros(claim.reimbursable)}</strong>
          </span>
        )}
        {reviewing && (
          <button
            className="btn btn--primary"
            disabled={claim.items.some((i) => decisions[i.id] === undefined)}
            onClick={() =>
              run(() =>
                mockApi.review(
                  claim.id,
                  claim.items.map((i) => ({
                    itemId: i.id,
                    accepted: decisions[i.id].accepted,
                    reason: decisions[i.id].reason,
                  })),
                ),
              )
            }
          >
            Enregistrer la revue
          </button>
        )}
      </div>

      {zoom && (
        <div
          className="receipt-modal"
          role="dialog"
          aria-modal="true"
          aria-label={zoom.receiptName}
          onClick={() => setZoom(null)}
        >
          <div className="receipt-modal__content" onClick={(e) => e.stopPropagation()}>
            <div className="row row--between">
              <strong>{zoom.receiptName}</strong>
              <button className="btn btn--ghost btn--small" onClick={() => setZoom(null)} autoFocus>
                Fermer
              </button>
            </div>
            {zoom.receiptType.startsWith('image/') ? (
              <img src={zoom.receiptUrl} alt={`Justificatif ${zoom.receiptName}`} />
            ) : (
              <a className="btn" href={zoom.receiptUrl} target="_blank" rel="noreferrer">
                Ouvrir le PDF
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
