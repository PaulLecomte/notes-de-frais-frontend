import { createContext } from 'react'
import type { UserDto } from '@/mocks/api'

export interface AuthContextValue {
  /** Utilisateur connecté, ou null. */
  user: UserDto | null
  login: (user: UserDto) => void
  logout: () => void
}

/** null hors d'un AuthProvider : useAuth le signale au lieu de renvoyer un faux utilisateur. */
export const AuthContext = createContext<AuthContextValue | null>(null)
