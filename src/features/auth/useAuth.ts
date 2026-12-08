import { useContext } from 'react'
import type { UserDto } from '@/mocks/api'
import { AuthContext, type AuthContextValue } from './AuthContext'

export function useAuth(): AuthContextValue {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error('useAuth doit être appelé sous un AuthProvider')
  return auth
}

/** Utilisateur connecté, garanti non nul dans les pages protégées (sous RequireAuth). */
export function useUser(): UserDto {
  const { user } = useAuth()
  if (!user) throw new Error('Page protégée rendue sans utilisateur connecté')
  return user
}
