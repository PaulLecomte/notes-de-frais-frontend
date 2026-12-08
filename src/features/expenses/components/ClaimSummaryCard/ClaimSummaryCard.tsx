import type { ClaimSummaryDto } from '@/mocks/api'
import { CardLink, CardMeta, CardTitle, formatAmount, Stack } from '@/ui'
import { formatMonth } from '../../format'
import { ClaimStatusBadge } from '../ClaimStatusBadge'

export interface ClaimSummaryCardProps {
  claim: ClaimSummaryDto
}

/** Résumé cliquable d'une note de frais (mois, nombre de dépenses, montants, statut) qui ouvre son détail. */
export function ClaimSummaryCard({ claim }: ClaimSummaryCardProps) {
  const paid = claim.status === 'VALIDATED' || claim.status === 'REIMBURSED'
  return (
    <CardLink to={`/claims/${claim.id}`}>
      <div>
        <CardTitle>{formatMonth(claim.month)}</CardTitle>
        <CardMeta>
          {claim.itemCount} dépense(s) · {formatAmount(claim.total)}
          {paid ? ` · remboursable ${formatAmount(claim.reimbursable)}` : ''}
        </CardMeta>
      </div>
      <ClaimStatusBadge status={claim.status} />
    </CardLink>
  )
}

export interface ClaimSummaryListProps {
  claims: ReadonlyArray<ClaimSummaryDto>
}

/** Liste des notes d'un salarié, la plus récente en premier (ordre fourni par l'API). */
export function ClaimSummaryList({ claims }: ClaimSummaryListProps) {
  return (
    <Stack as="ul" gap="sm">
      {claims.map((claim) => (
        <li key={claim.id}>
          <ClaimSummaryCard claim={claim} />
        </li>
      ))}
    </Stack>
  )
}
