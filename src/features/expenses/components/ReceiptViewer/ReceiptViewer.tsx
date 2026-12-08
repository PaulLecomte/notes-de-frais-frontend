import type { ItemDto } from '@/mocks/api'
import { ButtonLink, Modal } from '@/ui'
import styles from './ReceiptViewer.module.scss'

export interface ReceiptViewerProps {
  /** Dépense dont le justificatif est affiché ; null : fenêtre fermée. */
  item: ItemDto | null
  onClose: () => void
}

/** Justificatif d'une dépense en grand, dans une fenêtre modale (image) ou à ouvrir dans un onglet (PDF). */
export function ReceiptViewer({ item, onClose }: ReceiptViewerProps) {
  return (
    <Modal open={item !== null} onClose={onClose} title={item?.receiptName}>
      {item &&
        (item.receiptType.startsWith('image/') ? (
          <img className={styles.image} src={item.receiptUrl} alt={`Justificatif ${item.receiptName}`} />
        ) : (
          <ButtonLink href={item.receiptUrl} target="_blank">
            Ouvrir le PDF
          </ButtonLink>
        ))}
    </Modal>
  )
}
