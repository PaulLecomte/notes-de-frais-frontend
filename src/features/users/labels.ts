import type { BadgeTone } from '@/ui'
import type { Role } from '@/api'

/** Rôles dans l'ordre d'affichage (liste déroulante). */
export const ROLES: ReadonlyArray<Role> = ['USER', 'ADMIN']

export const ROLE_LABELS: Record<Role, string> = {
  USER: 'Utilisateur',
  ADMIN: 'Administrateur',
}

export const ROLE_TONES: Record<Role, BadgeTone> = {
  USER: 'neutral',
  ADMIN: 'accent',
}

/** Statut d'un compte : un compte désactivé ne peut plus se connecter. */
export const ACCOUNT_STATUS_LABELS = { enabled: 'Actif', disabled: 'Désactivé' } as const

export type AccountStatus = keyof typeof ACCOUNT_STATUS_LABELS

export const ACCOUNT_STATUS_TONES: Record<AccountStatus, BadgeTone> = {
  enabled: 'info',
  disabled: 'danger',
}

export const accountStatusOf = (enabled: boolean): AccountStatus => (enabled ? 'enabled' : 'disabled')
