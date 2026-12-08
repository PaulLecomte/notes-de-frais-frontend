import { Outlet } from 'react-router'
import { useAuth, useUser } from '@/features/auth'
import { AppLayout, Badge, Button, type AppNavItem } from '@/ui'

const NAVIGATION: ReadonlyArray<AppNavItem> = [
  { to: '/', label: 'Mes notes', end: true },
  { to: '/review', label: 'Validation' },
  { to: '/stats', label: 'Statistiques' },
]

const ADMIN_NAVIGATION: ReadonlyArray<AppNavItem> = [
  ...NAVIGATION,
  { to: '/reimbursements', label: 'Remboursements' },
  { to: '/users', label: 'Utilisateurs' },
]

/** Gabarit des pages connectées : menu selon le rôle, utilisateur et déconnexion. */
export function AppShell() {
  const user = useUser()
  const { logout } = useAuth()
  const isAdmin = user.role === 'ADMIN'

  return (
    <AppLayout
      brand="Notes de frais"
      navigation={isAdmin ? ADMIN_NAVIGATION : NAVIGATION}
      actions={
        <>
          <span>{user.displayName}</span>
          {isAdmin && <Badge tone="accent">admin</Badge>}
          <Button variant="ghost" size="sm" onClick={logout}>
            Déconnexion
          </Button>
        </>
      }
    >
      <Outlet />
    </AppLayout>
  )
}
