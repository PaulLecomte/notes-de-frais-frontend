import { Text } from '@/ui'
import styles from './ReceiptPreview.module.scss'

export interface ReceiptPreviewProps {
  fileName: string
  /** URL de l'image à afficher ; null pour un fichier sans aperçu (PDF) : seul son nom est affiché. */
  src: string | null
}

/** Aperçu, avant envoi, du justificatif choisi dans un formulaire. */
export function ReceiptPreview({ fileName, src }: ReceiptPreviewProps) {
  if (src) return <img className={styles.image} src={src} alt="Aperçu du justificatif" />
  return (
    <Text as="p" tone="muted" size="sm">
      <span aria-hidden="true">📄 </span>
      {fileName}
    </Text>
  )
}
