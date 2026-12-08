import { useEffect, useId, useRef, type ReactNode } from 'react'
import { Button } from '../Button'
import styles from './Modal.module.scss'

export interface ModalProps {
  open: boolean
  /** Appelé quand l'utilisateur ferme la fenêtre : bouton, touche Échap ou clic sur le fond. */
  onClose: () => void
  /** Titre affiché, qui sert aussi de nom accessible à la fenêtre. */
  title: ReactNode
  children: ReactNode
  /** Libellé du bouton de fermeture. */
  closeLabel?: string
}

/**
 * Fenêtre modale sur l'élément <dialog> natif. Le navigateur gère la touche Échap,
 * le piège du focus dans la fenêtre et le retour du focus à l'élément d'origine à la fermeture.
 * Composant contrôlé : l'appelant possède l'état `open` et le remet à false dans `onClose`.
 */
export function Modal({ open, onClose, title, children, closeLabel = 'Fermer' }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  // Synchronise le <dialog> avec la prop `open`
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  // Toutes les fermetures passent par le <dialog> natif, qui émet un seul événement `close` :
  // onClose est donc appelé exactement une fois, quel que soit le moyen (bouton, Échap, fond).
  // Si c'est l'appelant qui a déjà remis `open` à false, il n'est pas prévenu une seconde fois.
  const requestClose = () => dialogRef.current?.close()

  return (
    // Clic sur le fond (le <dialog> lui-même, hors contenu) : fermeture.
    // L'équivalent clavier est la touche Échap, gérée nativement par <dialog>.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={titleId}
      onClose={() => {
        if (open) onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) requestClose()
      }}
    >
      <div className={styles.content}>
        <div className={styles.header}>
          <strong id={titleId}>{title}</strong>
          <Button variant="ghost" size="sm" onClick={requestClose}>
            {closeLabel}
          </Button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
