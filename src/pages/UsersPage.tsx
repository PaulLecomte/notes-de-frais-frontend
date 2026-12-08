import { useState } from 'react'
import { api, toApiError, useApiData, type UserDto } from '@/api'
import { useUser } from '@/features/auth'
import { UserForm, UsersTable, type UserFormValues } from '@/features/users'
import {
  Alert,
  Button,
  ConfirmDialog,
  EmptyState,
  Loader,
  Modal,
  PageHeader,
  Pagination,
  SearchForm,
  Stack,
} from '@/ui'

const PAGE_SIZE = 10

/** Fenêtre ouverte : création, modification d'un compte, ou aucune. */
type Editing = { mode: 'create' } | { mode: 'edit'; user: UserDto } | null

export default function UsersPage() {
  const me = useUser()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const {
    data: users,
    error,
    reload,
  } = useApiData(`users:${search}:${page}`, () => api.users.list({ search, page, size: PAGE_SIZE }))
  const [notice, setNotice] = useState<string | null>(null)
  const [editing, setEditing] = useState<Editing>(null)
  const [deleting, setDeleting] = useState<UserDto | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  function runSearch(term: string) {
    setSearch(term)
    setPage(0)
  }

  async function save(values: UserFormValues) {
    const { email, displayName, role, enabled, password } = values
    if (editing?.mode === 'edit') {
      await api.users.update(editing.user.id, { email, displayName, role, enabled })
      setNotice(`Compte de ${displayName.trim()} enregistré.`)
    } else {
      await api.users.create({ email, displayName, role, password })
      setNotice(`Compte de ${displayName.trim()} créé.`)
    }
    setEditing(null)
    reload()
  }

  function askDelete(user: UserDto) {
    setDeleteError(null)
    setDeleting(user)
  }

  async function confirmDelete() {
    if (!deleting) return
    setDeleteBusy(true)
    setDeleteError(null)
    try {
      await api.users.remove(deleting.id)
      setNotice(`Compte de ${deleting.displayName} supprimé.`)
      setDeleting(null)
      // Dernier compte de la page : on revient à la précédente plutôt qu'afficher une page vide
      if (users?.content.length === 1 && page > 0) setPage(page - 1)
      else reload()
    } catch (e) {
      setDeleteError(toApiError(e).message)
    } finally {
      setDeleteBusy(false)
    }
  }

  return (
    <>
      <PageHeader
        title="Utilisateurs"
        description="Comptes de l'application : rôle, accès et suppression."
        actions={
          <Button
            variant="primary"
            onClick={() => {
              setNotice(null)
              setEditing({ mode: 'create' })
            }}
          >
            Nouvel utilisateur
          </Button>
        }
      />
      <Stack>
        {notice && <Alert tone="success">{notice}</Alert>}
        {error && <Alert tone="error">{error.message}</Alert>}
        <SearchForm label="Rechercher un utilisateur" placeholder="Nom ou e-mail" onSearch={runSearch} />
        {!users ? (
          !error && <Loader />
        ) : users.content.length === 0 ? (
          <EmptyState>{search ? `Aucun compte ne correspond à « ${search} ».` : 'Aucun compte.'}</EmptyState>
        ) : (
          <>
            <UsersTable
              users={users.content}
              currentUserId={me.id}
              onEdit={(user) => {
                setNotice(null)
                setEditing({ mode: 'edit', user })
              }}
              onDelete={askDelete}
            />
            <Pagination page={users.page} totalPages={users.totalPages} onPageChange={setPage} />
          </>
        )}
      </Stack>

      <Modal
        open={editing !== null}
        title={editing?.mode === 'edit' ? `Modifier ${editing.user.displayName}` : 'Nouvel utilisateur'}
        onClose={() => setEditing(null)}
      >
        {editing && (
          <UserForm
            // Formulaire neuf pour chaque compte ouvert
            key={editing.mode === 'edit' ? editing.user.id : 'new'}
            user={editing.mode === 'edit' ? editing.user : undefined}
            self={editing.mode === 'edit' && editing.user.id === me.id}
            onSubmit={save}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={deleting !== null}
        title={`Supprimer ${deleting?.displayName ?? ''} ?`}
        confirmLabel="Supprimer"
        busy={deleteBusy}
        error={deleteError}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      >
        <p>Le compte et toutes ses notes de frais seront supprimés définitivement. Cette action est irréversible.</p>
      </ConfirmDialog>
    </>
  )
}
