import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import {
  CAPS,
  mockApi,
  type ApiError,
  type Category,
  type ClaimStatus,
  type ClaimSummaryDto,
  type ItemRequest,
} from '../mocks/api'

export const CATEGORY_LABELS: Record<Category, string> = {
  MEAL: 'Repas',
  HOTEL: 'Hôtel',
  TRANSPORT: 'Transport',
  OTHER: 'Autre',
}
const STATUS: Record<ClaimStatus, [string, string]> = {
  DRAFT: ['Brouillon', ''],
  SUBMITTED: ['Soumise', 'badge--info'],
  VALIDATED: ['Validée', 'badge--success'],
  REJECTED: ['Refusée', 'badge--danger'],
  REIMBURSED: ['Remboursée', 'badge--accent'],
}
const euros = (n: number) => n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })
const monthLabel = (m: string) =>
  new Date(`${m}-15T12:00:00`).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })

export default function MyClaimsPage() {
  const navigate = useNavigate()
  const [claims, setClaims] = useState<ClaimSummaryDto[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [form, setForm] = useState<ItemRequest>({
    date: new Date().toISOString().slice(0, 10),
    category: 'MEAL',
    amount: 0,
    description: '',
    justification: '',
  })
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [formError, setFormError] = useState<ApiError | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    mockApi
      .myClaims()
      .then(setClaims)
      .catch((e: ApiError) => setError(e.message))
  }, [])

  // aperçu local du justificatif choisi, libéré quand il change
  useEffect(() => {
    if (!file || !file.type.startsWith('image/')) {
      setPreview(null)
      return
    }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  const cap = CAPS[form.category]
  const over = cap !== null && form.amount > cap

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setSaving(true)
    setFormError(null)
    try {
      const claim = await mockApi.addItem(form, file)
      navigate(`/claims/${claim.id}`)
    } catch (e) {
      setFormError(e as ApiError)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Mes notes de frais</h1>
          <p>Une note par mois. Ajoutez vos dépenses puis soumettez la note à votre manager.</p>
        </div>
      </div>

      <div className="grid grid--2">
        <form className="card stack" onSubmit={onSubmit}>
          <h2>Nouvelle dépense</h2>
          {formError && (
            <div className="alert alert--error">
              {formError.fields ? Object.values(formError.fields).join(' · ') : formError.message}
            </div>
          )}
          <div className="form-grid">
            <label className="field">
              <span>Date</span>
              <input
                type="date"
                value={form.date}
                max={new Date().toISOString().slice(0, 10)}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                required
              />
            </label>
            <label className="field">
              <span>Catégorie</span>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as Category })}
              >
                {(Object.keys(CATEGORY_LABELS) as Category[]).map((c) => (
                  <option key={c} value={c}>
                    {CATEGORY_LABELS[c]}
                    {CAPS[c] ? ` (max ${CAPS[c]} €)` : ''}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Montant TTC (€)</span>
              <input
                type="number"
                min={0.01}
                step={0.01}
                value={form.amount || ''}
                onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })}
                required
              />
            </label>
            <label className="field">
              <span>Justificatif (JPEG, PNG, PDF — 5 Mo)</span>
              <input
                type="file"
                accept="image/jpeg,image/png,application/pdf"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                required
              />
            </label>
            <label className="field full">
              <span>Description</span>
              <input
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                required
                maxLength={300}
              />
            </label>
            {over && (
              <label className="field full">
                <span>Justification du dépassement (plafond {cap} €)</span>
                <textarea
                  value={form.justification}
                  onChange={(e) => setForm({ ...form, justification: e.target.value })}
                  required
                  maxLength={500}
                />
              </label>
            )}
          </div>
          {preview && <img className="receipt-preview" src={preview} alt="Aperçu du justificatif" />}
          {file && !preview && <p className="muted small">📄 {file.name}</p>}
          <button className="btn btn--primary" disabled={saving}>
            {saving ? 'Envoi…' : 'Ajouter à la note du mois'}
          </button>
        </form>

        <div className="card">
          <h2>Mes notes</h2>
          {error && <div className="alert alert--error">{error}</div>}
          {!claims ? (
            <div className="loading">Chargement…</div>
          ) : claims.length === 0 ? (
            <div className="empty">Aucune note pour l'instant.</div>
          ) : (
            <div className="stack stack--small section">
              {claims.map((c) => (
                <Link key={c.id} to={`/claims/${c.id}`} className="card card--link row row--between">
                  <div>
                    <div className="card__title">{monthLabel(c.month)}</div>
                    <div className="card__meta">
                      {c.itemCount} dépense(s) · {euros(c.total)}
                      {c.status === 'VALIDATED' || c.status === 'REIMBURSED'
                        ? ` · remboursable ${euros(c.reimbursable)}`
                        : ''}
                    </div>
                  </div>
                  <span className={`badge ${STATUS[c.status][1]}`}>{STATUS[c.status][0]}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
