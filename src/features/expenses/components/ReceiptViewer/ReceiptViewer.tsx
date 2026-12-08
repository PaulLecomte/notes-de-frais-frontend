import type { ItemDto } from '@/api'
import { Alert, ButtonLink, Loader, Modal } from '@/ui'
import { useReceiptFile } from '../../receipts'
import styles from './ReceiptViewer.module.scss'

export interface ReceiptViewerProps {
  /** Dépense dont le justificatif est affiché ; null : fenêtre fermée. */
  item: ItemDto | null
  onClose: () => void
}

/**
 * Justificatif d'une dépense en grand, dans une fenêtre modale (image) ou à ouvrir dans un onglet (PDF).
 * Le fichier est téléchargé depuis l'API à l'ouverture.
 */
export function ReceiptViewer({ item, onClose }: ReceiptViewerProps) {
  const receipt = useReceiptFile(item)
  return (
    <Modal open={item !== null} onClose={onClose} title={item?.receiptName}>
      {item && <ReceiptContent item={item} url={receipt.url} failed={receipt.failed} />}
    </Modal>
  )
}

function ReceiptContent({ item, url, failed }: { item: ItemDto; url: string | null; failed: boolean }) {
  if (failed) return <Alert tone="error">Le justificatif n'a pas pu être chargé.</Alert>
  if (!url) return <Loader />
  if (item.receiptType.startsWith('image/'))
    return <img className={styles.image} src={url} alt={`Justificatif ${item.receiptName}`} />
  return (
    <ButtonLink href={url} target="_blank">
      Ouvrir le PDF
    </ButtonLink>
  )
}
