import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { useAuth } from './useAuth'

export interface RequireAuthProps {
  children: ReactNode
  /** Réservé aux administrateurs ; les autres utilisateurs sont renvoyés à l'accueil. */
  admin?: boolean
}

/** Page où l'utilisateur était quand sa session a expiré (état de navigation de /login). */
export interface LoginRedirectState {
  from: string
}

/**
 * Garde de route : redirige vers la connexion si personne n'est connecté.
 * Après une expiration de session, retient la page en cours pour y revenir une fois reconnecté ;
 * pas après une déconnexion volontaire, où l'utilisateur suivant n'a rien à faire sur cette page.
 */
export function RequireAuth({ children, admin = false }: RequireAuthProps) {
  const { user, sessionExpired } = useAuth()
  const location = useLocation()
  if (!user) {
    const state: LoginRedirectState | undefined = sessionExpired
      ? { from: location.pathname + location.search }
      : undefined
    return <Navigate to="/login" replace state={state} />
  }
  if (admin && user.role !== 'ADMIN') return <Navigate to="/" replace />
  return children
}
