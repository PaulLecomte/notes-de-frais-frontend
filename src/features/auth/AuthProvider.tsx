import { useMemo, useState, type ReactNode } from 'react'
import { mockApi, type UserDto } from '@/mocks/api'
import { AuthContext, type AuthContextValue } from './AuthContext'

/**
 * Session de l'utilisateur connecté.
 * L'utilisateur est gardé en mémoire (état React), jamais dans localStorage.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserDto | null>(null)

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      login: setUser,
      logout: () => {
        mockApi.logout()
        setUser(null)
      },
    }),
    [user],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
