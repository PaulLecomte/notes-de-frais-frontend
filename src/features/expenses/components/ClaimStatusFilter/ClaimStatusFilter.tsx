import type { ClaimStatus } from '@/mocks/api'

/** Statut filtré ; chaîne vide : toutes les notes. */
export type ClaimStatusFilterValue = ClaimStatus | ''

export interface ClaimStatusFilterProps {
  value: ClaimStatusFilterValue
  onChange: (value: ClaimStatusFilterValue) => void
}

const OPTIONS: ReadonlyArray<{ value: ClaimStatusFilterValue; label: string }> = [
  { value: 'SUBMITTED', label: 'À valider' },
  { value: '', label: 'Toutes' },
  { value: 'VALIDATED', label: 'Validées' },
  { value: 'REJECTED', label: 'Refusées' },
  { value: 'REIMBURSED', label: 'Remboursées' },
]

/**
 * Filtre des notes de l'équipe par statut, dans l'en-tête de la page Validation.
 * Liste native et compacte comme dans le code d'origine ; son nom accessible est porté par aria-label.
 */
export function ClaimStatusFilter({ value, onChange }: ClaimStatusFilterProps) {
  return (
    <select
      aria-label="Statut des notes"
      value={value}
      onChange={(e) => onChange(e.target.value as ClaimStatusFilterValue)}
    >
      {OPTIONS.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  )
}
