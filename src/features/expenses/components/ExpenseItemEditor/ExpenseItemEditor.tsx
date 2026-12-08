import { useState } from 'react'
import type { Category, ItemDto, ItemRequest } from '@/mocks/api'
import { Button, FileField, Inline, Stack } from '@/ui'
import { CATEGORIES, CATEGORY_LABELS } from '../../labels'
import { isOverCap } from '../../rules'
import styles from './ExpenseItemEditor.module.scss'

export interface ExpenseItemEditorProps {
  /** Dépense modifiée : valeurs initiales du formulaire. */
  item: ItemDto
  /** Enregistre la dépense ; le justificatif n'est remplacé que si un nouveau fichier est choisi. */
  onSave: (draft: ItemRequest, receipt: File | null) => void
  onCancel: () => void
}

/**
 * Modification d'une dépense, en place dans sa carte (corps d'ExpenseItemCard).
 * Les champs gardent l'apparence native et compacte du code d'origine ; sans libellé visible,
 * leur nom accessible est porté par aria-label.
 */
export function ExpenseItemEditor({ item, onSave, onCancel }: ExpenseItemEditorProps) {
  const [draft, setDraft] = useState<ItemRequest>({
    date: item.date,
    category: item.category,
    amount: item.amount,
    description: item.description,
    justification: item.justification ?? '',
  })
  const [receipt, setReceipt] = useState<File | null>(null)

  return (
    <Stack>
      <Inline>
        <input
          type="date"
          aria-label="Date"
          value={draft.date}
          onChange={(e) => setDraft({ ...draft, date: e.target.value })}
        />
        <select
          aria-label="Catégorie"
          value={draft.category}
          onChange={(e) => setDraft({ ...draft, category: e.target.value as Category })}
        >
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {CATEGORY_LABELS[category]}
            </option>
          ))}
        </select>
        <input
          className={styles.amount}
          type="number"
          step={0.01}
          aria-label="Montant TTC (€)"
          value={draft.amount}
          onChange={(e) => setDraft({ ...draft, amount: Number(e.target.value) })}
        />
      </Inline>
      <input
        aria-label="Description"
        value={draft.description}
        onChange={(e) => setDraft({ ...draft, description: e.target.value })}
      />
      {isOverCap(draft.category, draft.amount) && (
        <input
          aria-label="Justification du dépassement"
          placeholder="Justification du dépassement"
          value={draft.justification ?? ''}
          onChange={(e) => setDraft({ ...draft, justification: e.target.value })}
        />
      )}
      <FileField
        label="Remplacer le justificatif (facultatif)"
        accept="image/jpeg,image/png,application/pdf"
        onFileSelect={setReceipt}
      />
      <Inline>
        <Button variant="primary" size="sm" onClick={() => onSave(draft, receipt)}>
          Enregistrer
        </Button>
        <Button variant="ghost" size="sm" onClick={onCancel}>
          Annuler
        </Button>
      </Inline>
    </Stack>
  )
}
