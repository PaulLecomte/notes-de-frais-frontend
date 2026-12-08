// Données d'exemple des stories des composants métier (jamais importées par l'application).
import type { Decorator } from '@storybook/react-vite'
import type { ClaimSummaryDto, ItemDto } from '@/api'
import { ReceiptLoaderContext, type ReceiptLoader } from './receipts'

/** Ticket de caisse factice (SVG) en data URI : aucune requête réseau dans les stories. */
export const sampleReceiptUrl =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="260"><rect width="200" height="260" fill="#fff" stroke="#999"/><text x="20" y="40" font-family="monospace" font-size="14">TICKET</text><text x="20" y="220" font-family="monospace" font-size="14">TOTAL</text></svg>',
  )

export const sampleItem: ItemDto = {
  id: 'i-1',
  date: '2026-12-03',
  category: 'TRANSPORT',
  amount: 42,
  description: 'Train Paris – Lille',
  justification: null,
  receiptName: 'billet.svg',
  receiptType: 'image/svg+xml',
  accepted: null,
  rejectReason: null,
  overCap: false,
}

export const sampleOverCapItem: ItemDto = {
  ...sampleItem,
  id: 'i-2',
  category: 'MEAL',
  amount: 38.5,
  description: 'Dîner avec un client',
  justification: 'Client important, restaurant imposé',
  overCap: true,
}

export const samplePdfItem: ItemDto = {
  ...sampleItem,
  id: 'i-3',
  category: 'HOTEL',
  amount: 98,
  description: 'Hôtel Lyon',
  receiptName: 'facture.pdf',
  receiptType: 'application/pdf',
}

export const sampleClaim: ClaimSummaryDto = {
  id: 'c-1',
  userId: 'u-alice',
  userName: 'Alice Martin',
  month: '2026-12',
  status: 'DRAFT',
  itemCount: 2,
  total: 60.9,
  reimbursable: 0,
}

/** Justificatifs servis sans API : le ticket d'exemple, ou un PDF minimal pour samplePdfItem. */
const loadSampleReceipt: ReceiptLoader = async (itemId) =>
  itemId === samplePdfItem.id
    ? new Blob(['%PDF-1.4'], { type: 'application/pdf' })
    : (await fetch(sampleReceiptUrl)).blob()

/** Décorateur des stories qui affichent un justificatif (vignette, fenêtre). */
export const withSampleReceipts: Decorator = (Story) => (
  <ReceiptLoaderContext value={loadSampleReceipt}>
    <Story />
  </ReceiptLoaderContext>
)
