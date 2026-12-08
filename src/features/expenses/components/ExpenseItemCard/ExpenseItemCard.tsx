import clsx from 'clsx'
import type { ReactNode } from 'react'
import type { ItemDto } from '@/api'
import { Amount, Badge, Card, CardMeta, CardTitle, Inline, Text, Thumbnail } from '@/ui'
import { formatDate } from '../../format'
import { CATEGORY_LABELS } from '../../labels'
import { useReceiptFile } from '../../receipts'
import styles from './ExpenseItemCard.module.scss'

export interface ExpenseItemCardProps {
  item: ItemDto
  /** Ouvre le justificatif en grand (vignette cliquable). */
  onOpenReceipt: () => void
  /** Corps de la carte : ExpenseItemDetails en lecture, ExpenseItemEditor en modification. */
  children: ReactNode
  /** Actions sous le corps : modifier / supprimer, ou décision du manager. */
  footer?: ReactNode
}

/**
 * Ligne de dépense dans le détail d'une note : vignette du justificatif à gauche, contenu à droite.
 * Élément de liste (<li>) : à placer dans une liste, par exemple <Stack as="ul">.
 * La vignette d'une image est chargée depuis l'API (voir useReceiptFile).
 * Une dépense refusée par le manager est atténuée et marquée d'un liseré rouge.
 */
export function ExpenseItemCard({ item, onOpenReceipt, children, footer }: ExpenseItemCardProps) {
  const isImage = item.receiptType.startsWith('image/')
  // Seules les images ont un aperçu : un PDF n'est téléchargé qu'à l'ouverture
  const receipt = useReceiptFile(isImage ? item : null)
  return (
    <Card as="li" className={clsx(styles.card, item.accepted === false && styles.refused)}>
      <Thumbnail
        src={receipt.url ?? undefined}
        fallback={isImage ? undefined : 'PDF'}
        loading={isImage && receipt.url === null && !receipt.failed}
        label={`Voir le justificatif ${item.receiptName}`}
        onClick={onOpenReceipt}
      />
      <div className={styles.body}>
        {children}
        {footer && <Inline className={styles.footer}>{footer}</Inline>}
      </div>
    </Card>
  )
}

export interface ExpenseItemDetailsProps {
  item: ItemDto
}

/** Contenu d'une dépense en lecture : description, date, catégorie, justification, décision, montant. */
export function ExpenseItemDetails({ item }: ExpenseItemDetailsProps) {
  return (
    <Inline justify="between">
      <div>
        <CardTitle>{item.description}</CardTitle>
        <CardMeta>
          {formatDate(item.date)} · {CATEGORY_LABELS[item.category]}
          {item.overCap && <Badge tone="warning">au-delà du plafond</Badge>}
        </CardMeta>
        {item.justification && (
          <Text as="div" size="sm" tone="muted">
            Justification : {item.justification}
          </Text>
        )}
        {item.accepted === false && (
          <Text as="div" size="sm" tone="danger">
            Refusée : {item.rejectReason}
          </Text>
        )}
        {item.accepted === true && (
          <Text as="div" size="sm" tone="success">
            Acceptée
          </Text>
        )}
      </div>
      <Amount value={item.amount} strong />
    </Inline>
  )
}
