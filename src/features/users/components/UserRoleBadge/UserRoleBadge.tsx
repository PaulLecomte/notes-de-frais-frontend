import type { Role } from '@/api'
import { Badge } from '@/ui'
import { ROLE_LABELS, ROLE_TONES } from '../../labels'

export interface UserRoleBadgeProps {
  role: Role
}

/** Rôle d'un compte : Badge spécialisé, libellé et couleur fixés par le rôle. */
export function UserRoleBadge({ role }: UserRoleBadgeProps) {
  return <Badge tone={ROLE_TONES[role]}>{ROLE_LABELS[role]}</Badge>
}
