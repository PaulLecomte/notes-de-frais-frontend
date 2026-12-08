import { Badge } from '@/ui'
import { ACCOUNT_STATUS_LABELS, ACCOUNT_STATUS_TONES, accountStatusOf } from '../../labels'

export interface UserStatusBadgeProps {
  enabled: boolean
}

/** Statut d'un compte (actif ou désactivé) : Badge spécialisé. */
export function UserStatusBadge({ enabled }: UserStatusBadgeProps) {
  const status = accountStatusOf(enabled)
  return <Badge tone={ACCOUNT_STATUS_TONES[status]}>{ACCOUNT_STATUS_LABELS[status]}</Badge>
}
