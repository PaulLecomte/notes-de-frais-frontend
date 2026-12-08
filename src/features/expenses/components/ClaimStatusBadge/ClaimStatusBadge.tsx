import type { ClaimStatus } from '@/mocks/api'
import { Badge } from '@/ui'
import { CLAIM_STATUS_LABELS, CLAIM_STATUS_TONES } from '../../labels'

export interface ClaimStatusBadgeProps {
  status: ClaimStatus
}

/** Statut d'une note de frais : Badge spécialisé, libellé et couleur fixés par le statut. */
export function ClaimStatusBadge({ status }: ClaimStatusBadgeProps) {
  return <Badge tone={CLAIM_STATUS_TONES[status]}>{CLAIM_STATUS_LABELS[status]}</Badge>
}
