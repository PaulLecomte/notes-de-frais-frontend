// Données de démonstration, chargées en mémoire au démarrage de l'application.
import type { Role } from './api'

export interface MockUser {
  id: string
  email: string
  password: string
  displayName: string
  role: Role
  enabled: boolean
  note?: string
}

export const users: MockUser[] = [
  {
    id: 'u-admin',
    email: 'admin@example.com',
    password: 'admin123',
    displayName: 'Admin Démo',
    role: 'ADMIN',
    enabled: true,
    note: 'comptabilité : rembourse',
  },
  {
    id: 'u-marc',
    email: 'marc@example.com',
    password: 'marc123',
    displayName: 'Marc Lefèvre',
    role: 'USER',
    enabled: true,
    note: "manager d'Alice et Bob",
  },
  {
    id: 'u-alice',
    email: 'alice@example.com',
    password: 'alice123',
    displayName: 'Alice Martin',
    role: 'USER',
    enabled: true,
    note: 'note du mois en brouillon',
  },
  {
    id: 'u-bob',
    email: 'bob@example.com',
    password: 'bob123',
    displayName: 'Bob Durand',
    role: 'USER',
    enabled: true,
    note: 'note soumise à valider',
  },
]

// ---------- Notes de frais ----------

export type Category = 'MEAL' | 'HOTEL' | 'TRANSPORT' | 'OTHER'
export type ClaimStatus = 'DRAFT' | 'SUBMITTED' | 'VALIDATED' | 'REJECTED' | 'REIMBURSED'

export interface ItemRecord {
  id: string
  date: string
  category: Category
  amount: number
  description: string
  justification: string | null
  receiptName: string
  receiptType: string
  /** URL locale du justificatif (blob:) ou image de démonstration (data:) */
  receiptUrl: string
  accepted: boolean | null
  rejectReason: string | null
}

export interface ClaimRecord {
  id: string
  userId: string
  month: string
  status: ClaimStatus
  items: ItemRecord[]
  submittedAt: string | null
  reviewedBy: string | null
  reviewedAt: string | null
  reimbursedAt: string | null
}

export const reports: { employeeId: string; managerId: string }[] = [
  { employeeId: 'u-alice', managerId: 'u-marc' },
  { employeeId: 'u-bob', managerId: 'u-marc' },
]

/** Petit ticket de caisse factice (SVG) pour les données de démonstration. */
const TICKET =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="260"><rect width="200" height="260" fill="#fff" stroke="#999"/><text x="20" y="40" font-family="monospace" font-size="14">TICKET</text><text x="20" y="80" font-family="monospace" font-size="12">Démonstration</text><text x="20" y="220" font-family="monospace" font-size="14">TOTAL</text></svg>',
  )

const pad = (n: number) => String(n).padStart(2, '0')
const d = new Date()
const thisMonth = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
const prev = new Date(d.getFullYear(), d.getMonth() - 1, 15)
const lastMonth = `${prev.getFullYear()}-${pad(prev.getMonth() + 1)}`
const day = (month: string, n: number) => `${month}-${pad(Math.min(n, 28))}`
const today = Math.max(1, d.getDate() - 1)

export const claims: ClaimRecord[] = [
  {
    id: 'c-1',
    userId: 'u-alice',
    month: thisMonth,
    status: 'DRAFT',
    submittedAt: null,
    reviewedBy: null,
    reviewedAt: null,
    reimbursedAt: null,
    items: [
      {
        id: 'i-1',
        date: day(thisMonth, Math.min(today, 3)),
        category: 'MEAL',
        amount: 18.9,
        description: 'Déjeuner avec un client',
        justification: null,
        receiptName: 'ticket.svg',
        receiptType: 'image/svg+xml',
        receiptUrl: TICKET,
        accepted: null,
        rejectReason: null,
      },
      {
        id: 'i-2',
        date: day(thisMonth, Math.min(today, 5)),
        category: 'TRANSPORT',
        amount: 42,
        description: 'Train Paris – Lille',
        justification: null,
        receiptName: 'billet.svg',
        receiptType: 'image/svg+xml',
        receiptUrl: TICKET,
        accepted: null,
        rejectReason: null,
      },
    ],
  },
  {
    id: 'c-2',
    userId: 'u-alice',
    month: lastMonth,
    status: 'REIMBURSED',
    submittedAt: prev.toISOString(),
    reviewedBy: 'u-marc',
    reviewedAt: prev.toISOString(),
    reimbursedAt: prev.toISOString(),
    items: [
      {
        id: 'i-3',
        date: day(lastMonth, 12),
        category: 'HOTEL',
        amount: 135,
        description: 'Hôtel salon professionnel',
        justification: 'Seul hôtel disponible près du salon',
        receiptName: 'hotel.svg',
        receiptType: 'image/svg+xml',
        receiptUrl: TICKET,
        accepted: true,
        rejectReason: null,
      },
    ],
  },
  {
    id: 'c-3',
    userId: 'u-bob',
    month: lastMonth,
    status: 'SUBMITTED',
    submittedAt: prev.toISOString(),
    reviewedBy: null,
    reviewedAt: null,
    reimbursedAt: null,
    items: [
      {
        id: 'i-4',
        date: day(lastMonth, 8),
        category: 'MEAL',
        amount: 24,
        description: 'Dîner déplacement Lyon',
        justification: null,
        receiptName: 'diner.svg',
        receiptType: 'image/svg+xml',
        receiptUrl: TICKET,
        accepted: null,
        rejectReason: null,
      },
      {
        id: 'i-5',
        date: day(lastMonth, 9),
        category: 'OTHER',
        amount: 15.5,
        description: 'Parking',
        justification: null,
        receiptName: 'parking.svg',
        receiptType: 'image/svg+xml',
        receiptUrl: TICKET,
        accepted: null,
        rejectReason: null,
      },
    ],
  },
]
