import { createContext } from 'react'
import type { UserDto } from '@/api'

export interface AuthContextValue {
  /** Utilisateur connecté, ou null. */
  user: UserDto | null
  /** La dernière session a été fermée par l'API (jetons expirés ou refusés), pas par l'utilisateur. */
  sessionExpired: boolean
  login: (user: UserDto) => void
  logout: () => void
}

/** null hors d'un AuthProvider : useAuth le signale au lieu de renvoyer un faux utilisateur. */
export const AuthContext = createContext<AuthContextValue | null>(null)
