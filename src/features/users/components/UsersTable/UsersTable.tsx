import type { UserDto } from '@/api'
import { Button, DataTable, Inline, Text, VisuallyHidden, type DataTableColumn } from '@/ui'
import { UserRoleBadge } from '../UserRoleBadge'
import { UserStatusBadge } from '../UserStatusBadge'

export interface UsersTableProps {
  users: ReadonlyArray<UserDto>
  /** Compte connecté : signalé « (vous) » et sans bouton de suppression. */
  currentUserId: string
  onEdit: (user: UserDto) => void
  onDelete: (user: UserDto) => void
}

/**
 * Liste des comptes : nom, e-mail, rôle, statut et actions.
 * Les boutons portent le nom de la personne pour les lecteurs d'écran (« Modifier Alice Martin »).
 */
export function UsersTable({ users, currentUserId, onEdit, onDelete }: UsersTableProps) {
  const columns: ReadonlyArray<DataTableColumn<UserDto>> = [
    {
      id: 'name',
      header: 'Nom',
      strong: true,
      cell: (user) => (
        <>
          {user.displayName}
          {user.id === currentUserId && <Text tone="muted"> (vous)</Text>}
        </>
      ),
    },
    { id: 'email', header: 'E-mail', cell: (user) => user.email },
    { id: 'role', header: 'Rôle', cell: (user) => <UserRoleBadge role={user.role} /> },
    { id: 'status', header: 'Statut', cell: (user) => <UserStatusBadge enabled={user.enabled} /> },
    {
      id: 'actions',
      header: 'Actions',
      cell: (user) => (
        <Inline>
          <Button size="sm" onClick={() => onEdit(user)}>
            Modifier<VisuallyHidden> {user.displayName}</VisuallyHidden>
          </Button>
          {user.id !== currentUserId && (
            <Button size="sm" variant="danger" onClick={() => onDelete(user)}>
              Supprimer<VisuallyHidden> {user.displayName}</VisuallyHidden>
            </Button>
          )}
        </Inline>
      ),
    },
  ]

  return <DataTable caption="Utilisateurs" columns={columns} rows={users} getRowKey={(user) => user.id} framed />
}
