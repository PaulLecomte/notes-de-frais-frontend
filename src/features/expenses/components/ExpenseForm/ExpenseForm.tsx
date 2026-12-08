import { useEffect, useRef, useState, type FormEvent } from 'react'
import { toApiError, type Category, type ItemRequest } from '@/api'
import { Alert, Button, Card, FileField, FormGrid, SelectField, Stack, TextareaField, TextField } from '@/ui'
import { describeApiError } from '../../errors'
import { todayIso } from '../../format'
import { CATEGORIES, CATEGORY_LABELS } from '../../labels'
import { capOf, isOverCap } from '../../rules'
import { ReceiptPreview } from '../ReceiptPreview'

export interface ExpenseFormProps {
  /**
   * Envoi de la dépense et de son justificatif.
   * Si la promesse est rejetée avec une erreur de l'API, le message est affiché dans le formulaire.
   */
  onSubmit: (item: ItemRequest, receipt: File | null) => Promise<void>
}

const RECEIPT_TYPES = 'image/jpeg,image/png,application/pdf'

const CATEGORY_OPTIONS = CATEGORIES.map((category) => {
  const cap = capOf(category)
  return { value: category, label: cap ? `${CATEGORY_LABELS[category]} (max ${cap} €)` : CATEGORY_LABELS[category] }
})

interface Receipt {
  file: File
  /** URL locale de l'aperçu (images seulement), à libérer quand le fichier change. */
  previewUrl: string | null
}

/**
 * Formulaire « Nouvelle dépense ». Au-delà du plafond de la catégorie, une justification devient obligatoire.
 * Les règles sont vérifiées à nouveau par l'API : le formulaire ne fait que guider la saisie.
 */
export function ExpenseForm({ onSubmit }: ExpenseFormProps) {
  const [item, setItem] = useState<ItemRequest>({
    date: todayIso(),
    category: 'MEAL',
    amount: 0,
    description: '',
    justification: '',
  })
  const [receipt, setReceipt] = useState<Receipt | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  // L'URL d'aperçu est créée au choix du fichier et libérée au suivant ou au démontage
  const previewUrl = useRef<string | null>(null)
  useEffect(() => () => revoke(previewUrl), [])

  function selectReceipt(file: File | null) {
    revoke(previewUrl)
    previewUrl.current = file?.type.startsWith('image/') ? URL.createObjectURL(file) : null
    setReceipt(file ? { file, previewUrl: previewUrl.current } : null)
  }

  const cap = capOf(item.category)
  const overCap = isOverCap(item.category, item.amount)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setSaving(true)
    setError(null)
    try {
      await onSubmit(item, receipt?.file ?? null)
    } catch (e) {
      setError(describeApiError(toApiError(e)))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card as="form" onSubmit={handleSubmit}>
      <Stack>
        <h2>Nouvelle dépense</h2>
        {error && <Alert tone="error">{error}</Alert>}
        <FormGrid>
          <TextField
            label="Date"
            type="date"
            value={item.date}
            max={todayIso()}
            onChange={(e) => setItem({ ...item, date: e.target.value })}
            required
          />
          <SelectField<Category>
            label="Catégorie"
            options={CATEGORY_OPTIONS}
            value={item.category}
            onValueChange={(category) => setItem({ ...item, category })}
          />
          <TextField
            label="Montant TTC (€)"
            type="number"
            min={0.01}
            step={0.01}
            value={item.amount || ''}
            onChange={(e) => setItem({ ...item, amount: Number(e.target.value) })}
            required
          />
          <FileField
            label="Justificatif (JPEG, PNG, PDF — 5 Mo)"
            accept={RECEIPT_TYPES}
            onFileSelect={selectReceipt}
            required
          />
          <TextField
            label="Description"
            fullWidth
            value={item.description}
            onChange={(e) => setItem({ ...item, description: e.target.value })}
            required
            maxLength={300}
          />
          {overCap && (
            <TextareaField
              label={`Justification du dépassement (plafond ${cap} €)`}
              fullWidth
              value={item.justification}
              onChange={(e) => setItem({ ...item, justification: e.target.value })}
              required
              maxLength={500}
            />
          )}
        </FormGrid>
        {receipt && <ReceiptPreview fileName={receipt.file.name} src={receipt.previewUrl} />}
        <Button variant="primary" type="submit" loading={saving}>
          {saving ? 'Envoi…' : 'Ajouter à la note du mois'}
        </Button>
      </Stack>
    </Card>
  )
}

function revoke(url: { current: string | null }) {
  if (url.current) URL.revokeObjectURL(url.current)
  url.current = null
}
