import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import { useAuth } from './useAuth'

export interface RequireAuthProps {
  children: ReactNode
  /** Réservé aux administrateurs ; les autres utilisateurs sont renvoyés à l'accueil. */
  admin?: boolean
}

/** Garde de route : redirige vers la connexion si personne n'est connecté. */
export function RequireAuth({ children, admin = false }: RequireAuthProps) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (admin && user.role !== 'ADMIN') return <Navigate to="/" replace />
  return children
}
