import { RadioGroup } from '@/ui'

/** Décision du manager sur une dépense ; un refus doit être motivé. */
export interface ExpenseDecision {
  accepted: boolean
  reason: string
}

export interface ExpenseDecisionFieldProps {
  /** Ce sur quoi porte la décision (description de la dépense), pour nommer le groupe de boutons. */
  subject: string
  /** Décision en cours ; undefined tant que le manager n'a rien choisi. */
  value: ExpenseDecision | undefined
  onChange: (decision: ExpenseDecision) => void
}

type Choice = 'accept' | 'refuse'

const CHOICES = [
  { value: 'accept', label: 'Accepter' },
  { value: 'refuse', label: 'Refuser' },
] as const

/**
 * Choix Accepter / Refuser d'une dépense, puis motif en cas de refus.
 * Le motif garde l'apparence native du code d'origine : son libellé est porté par aria-label.
 */
export function ExpenseDecisionField({ subject, value, onChange }: ExpenseDecisionFieldProps) {
  const choice: Choice | undefined = value === undefined ? undefined : value.accepted ? 'accept' : 'refuse'

  return (
    <>
      <RadioGroup<Choice>
        legend={`Décision pour « ${subject} »`}
        hideLegend
        options={CHOICES}
        value={choice}
        onValueChange={(next) =>
          onChange(
            next === 'accept' ? { accepted: true, reason: '' } : { accepted: false, reason: value?.reason ?? '' },
          )
        }
      />
      {value?.accepted === false && (
        <input
          aria-label="Motif du refus"
          placeholder="Motif du refus"
          value={value.reason}
          onChange={(e) => onChange({ accepted: false, reason: e.target.value })}
        />
      )}
    </>
  )
}
