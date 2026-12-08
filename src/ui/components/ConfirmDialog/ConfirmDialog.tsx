import type { ReactNode } from 'react'
import { Alert } from '../Alert'
import { Button } from '../Button'
import { Inline } from '../Inline'
import { Modal } from '../Modal'

export interface ConfirmDialogProps {
  open: boolean
  /** Question posée, qui nomme aussi la fenêtre (« Supprimer Alice Martin ? »). */
  title: ReactNode
  /** Conséquences de l'action, surtout si elle est irréversible. */
  children: ReactNode
  /** Verbe de l'action (« Supprimer »), jamais « OK » : le bouton doit se comprendre seul. */
  confirmLabel: string
  cancelLabel?: string
  /** `danger` pour une action destructive (par défaut). */
  tone?: 'danger' | 'primary'
  /** Action en cours : le bouton de confirmation l'indique et l'annulation est suspendue. */
  busy?: boolean
  /** Échec de l'action, affiché dans la fenêtre restée ouverte. */
  error?: ReactNode
  onConfirm: () => void
  /** Annulation : bouton, touche Échap ou clic sur le fond. */
  onClose: () => void
}

/**
 * Demande de confirmation avant une action importante, sur la base de Modal.
 * Composant contrôlé : l'appelant mène l'action (busy, error) et ferme la fenêtre une fois réussie.
 */
export function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel,
  cancelLabel = 'Annuler',
  tone = 'danger',
  busy = false,
  error,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  return (
    <Modal open={open} title={title} onClose={onClose}>
      {error && <Alert tone="error">{error}</Alert>}
      <div>{children}</div>
      <Inline justify="end">
        <Button onClick={onClose} disabled={busy}>
          {cancelLabel}
        </Button>
        <Button variant={tone} loading={busy} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </Inline>
    </Modal>
  )
}
