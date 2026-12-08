import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, type UserDto } from '@/api'
import { AuthContext, type AuthContextValue } from './AuthContext'

/**
 * Session de l'utilisateur connecté.
 * L'utilisateur est gardé en mémoire (état React), jamais dans localStorage.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserDto | null>(null)

  // Jeton refusé par l'API : on oublie l'utilisateur, les gardes de route renvoient à la connexion
  useEffect(() => api.auth.onSessionExpired(() => setUser(null)), [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      login: setUser,
      logout: () => {
        api.auth.logout()
        setUser(null)
      },
    }),
    [user],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
