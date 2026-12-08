import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, type UserDto } from '@/api'
import { AuthContext, type AuthContextValue } from './AuthContext'

/**
 * Session de l'utilisateur connecté.
 * L'utilisateur est gardé en mémoire (état React), jamais dans localStorage.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserDto | null>(null)
  const [sessionExpired, setSessionExpired] = useState(false)

  // Jetons refusés par l'API (même après renouvellement) : on oublie l'utilisateur,
  // les gardes de route renvoient à la connexion, qui en donne la raison.
  useEffect(
    () =>
      api.auth.onSessionExpired(() => {
        setUser(null)
        setSessionExpired(true)
      }),
    [],
  )

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      sessionExpired,
      login: (next) => {
        setUser(next)
        setSessionExpired(false)
      },
      logout: () => {
        api.auth.logout()
        setUser(null)
        setSessionExpired(false)
      },
    }),
    [user, sessionExpired],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
